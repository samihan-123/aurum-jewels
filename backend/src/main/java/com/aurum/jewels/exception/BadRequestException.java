package com.aurum.jewels.exception;

/** For requests that make sense but can't be done, e.g. "only 2 left in stock". */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}
