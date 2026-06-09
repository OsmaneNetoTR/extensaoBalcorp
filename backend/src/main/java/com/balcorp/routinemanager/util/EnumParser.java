package com.balcorp.routinemanager.util;

import com.balcorp.routinemanager.exception.BusinessException;

public final class EnumParser {

    private EnumParser() {}

    public static <E extends Enum<E>> E parse(Class<E> enumClass, String value, String errorMsg) {
        try {
            return Enum.valueOf(enumClass, value.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BusinessException(errorMsg);
        }
    }
}
