package com.aurum.jewels.service;

import com.aurum.jewels.exception.BadRequestException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.Map;

/**
 * Talks to Razorpay. Two jobs:
 *
 * 1. createOrder(): before the payment window opens, ask Razorpay to create a
 *    payment request for an exact amount. The browser can't change that amount.
 *
 * 2. verifySignature(): after payment, Razorpay gives the browser a signature.
 *    We recompute it with our SECRET key. If it matches, the payment really
 *    came from Razorpay and wasn't faked by someone editing the request.
 *
 * Docs: https://razorpay.com/docs/payments/server-integration/java/
 */
@Service
public class RazorpayService {

    private static final Logger log = LoggerFactory.getLogger(RazorpayService.class);

    private final String keyId;
    private final String keySecret;
    private final RestClient restClient;

    public RazorpayService(@Value("${app.razorpay.key-id}") String keyId,
                           @Value("${app.razorpay.key-secret}") String keySecret) {
        this.keyId = keyId == null ? "" : keyId.trim();
        this.keySecret = keySecret == null ? "" : keySecret.trim();
        this.restClient = RestClient.builder()
                .baseUrl("https://api.razorpay.com/v1")
                .defaultHeaders(headers -> headers.setBasicAuth(this.keyId, this.keySecret))
                .build();

        // Printed once at startup, so you can see which mode is on.
        // Only the start of the Key ID is shown; the secret is NEVER printed.
        if (isEnabled()) {
            String shownId = this.keyId.length() > 12 ? this.keyId.substring(0, 12) + "..." : this.keyId;
            log.info("Razorpay ON with key {} (secret is {} characters long)", shownId, this.keySecret.length());
        } else {
            log.info("Razorpay keys not set: using DEMO payments");
        }
    }

    /** No keys in application.properties -> the shop runs in demo payment mode */
    public boolean isEnabled() {
        return !keyId.isEmpty() && !keySecret.isEmpty();
    }

    public String getKeyId() {
        return keyId;
    }

    /** Returns Razorpay's order id, e.g. "order_Nx1abc..." */
    public String createOrder(long amountInPaise, String receipt) {
        Map<String, Object> body = Map.of(
                "amount", amountInPaise,   // Razorpay counts in paise: ₹1 = 100
                "currency", "INR",
                "receipt", receipt);
        try {
            Map<?, ?> response = restClient.post()
                    .uri("/orders")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(Map.class);
            if (response == null || response.get("id") == null) {
                throw new BadRequestException("The payment service didn't respond. Try again.");
            }
            return response.get("id").toString();
        } catch (RestClientResponseException e) {
            // Razorpay answered with an error: log its exact reason for the developer
            log.warn("Razorpay rejected the order: HTTP {} {}", e.getStatusCode().value(), e.getResponseBodyAsString());
            if (e.getStatusCode().value() == 401) {
                throw new BadRequestException("Payment setup error: the Razorpay Key ID and Key Secret don't match.");
            }
            throw new BadRequestException("The payment service rejected the request. Try a smaller amount or try again.");
        } catch (RestClientException e) {
            // Couldn't reach Razorpay at all (no internet, firewall, proxy)
            log.warn("Couldn't reach Razorpay: {}", e.getMessage());
            throw new BadRequestException("Couldn't reach the payment service. Check your internet connection and try again.");
        }
    }

    /** signature must equal HMAC-SHA256("orderId|paymentId", keySecret) written as hex */
    public boolean verifySignature(String razorpayOrderId, String razorpayPaymentId, String signature) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(keySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] digest = mac.doFinal((razorpayOrderId + "|" + razorpayPaymentId).getBytes(StandardCharsets.UTF_8));
            String expected = HexFormat.of().formatHex(digest);
            // MessageDigest.isEqual compares in constant time (safer than equals)
            return MessageDigest.isEqual(
                    expected.getBytes(StandardCharsets.UTF_8),
                    signature.getBytes(StandardCharsets.UTF_8));
        } catch (GeneralSecurityException e) {
            return false;
        }
    }
}
