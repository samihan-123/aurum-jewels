package com.aurum.jewels.service;

import com.aurum.jewels.dto.MetalRateRequest;
import com.aurum.jewels.exception.ResourceNotFoundException;
import com.aurum.jewels.model.MetalRate;
import com.aurum.jewels.repository.MetalRateRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MetalRateService {

    private final MetalRateRepository metalRateRepository;

    public MetalRateService(MetalRateRepository metalRateRepository) {
        this.metalRateRepository = metalRateRepository;
    }

    public List<MetalRate> getAllRates() {
        return metalRateRepository.findAll();
    }

    @Transactional
    public MetalRate updateRate(Long id, MetalRateRequest request) {
        MetalRate rate = metalRateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Rate not found with id " + id));
        rate.setRatePerGram(request.ratePerGram());
        return metalRateRepository.save(rate);
    }
}
