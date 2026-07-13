package com.sankalp.CargoSetu.common.util;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

public final class HashUtil {

    private HashUtil() {}

    /** SHA-256(previousHash + payload), hex-encoded. This is the actual "chain link." */
    public static String chainHash(String previousHash, String payload) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashBytes = digest.digest((previousHash + payload).getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder();
            for (byte b : hashBytes) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (NoSuchAlgorithmException e) {
            // SHA-256 is guaranteed available on any standard JVM -- this should never happen.
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }

    public static final String GENESIS_HASH = "0".repeat(64);
}
