package com.aurum.jewels.exception;

public class EmailAlreadyUsedException extends RuntimeException {

    public EmailAlreadyUsedException(String email) {
        super("An account with " + email + " already exists. Sign in instead.");
    }
}
