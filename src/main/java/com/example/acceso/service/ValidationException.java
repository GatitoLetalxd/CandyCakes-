package com.example.acceso.service;

import java.util.Map;

/**
 * Custom exception for handling validation errors.
 * This exception is used to carry a map of field-specific error messages
 * from the service layer to the controller layer, allowing for detailed
 * error responses to the client.
 */
public class ValidationException extends Exception {

    private final Map<String, String> errors;

    public ValidationException(Map<String, String> errors) {
        this.errors = errors;
    }

    public Map<String, String> getErrors() {
        return errors;
    }
}