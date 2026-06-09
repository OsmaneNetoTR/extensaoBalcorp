package com.balcorp.routinemanager.util;

public final class CpfValidator {

    private CpfValidator() {}

    public static boolean isValid(String cpf) {
        if (cpf == null || cpf.length() != 11 || cpf.chars().distinct().count() == 1) {
            return false;
        }
        for (int t = 9; t < 11; t++) {
            int sum = 0;
            for (int i = 0; i < t; i++) {
                sum += (cpf.charAt(i) - '0') * ((t + 1) - i);
            }
            int digit = (sum * 10) % 11;
            if (digit == 10) digit = 0;
            if (cpf.charAt(t) - '0' != digit) return false;
        }
        return true;
    }
}
