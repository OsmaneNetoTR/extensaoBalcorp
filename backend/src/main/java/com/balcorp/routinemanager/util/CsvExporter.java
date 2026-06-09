package com.balcorp.routinemanager.util;

import com.balcorp.routinemanager.dto.response.RoutineResponse;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;

public final class CsvExporter {

    private static final String SEP = ";";
    private static final DateTimeFormatter BR_FORMAT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    private static final DateTimeFormatter ISO_FULL = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

    private CsvExporter() {}

    public static String exportRoutines(List<RoutineResponse> routines) {
        StringBuilder csv = new StringBuilder();
        // BOM UTF-8 para o Excel brasileiro reconhecer a codificação
        csv.append('﻿');
        csv.append("ID").append(SEP)
           .append("Nome").append(SEP)
           .append("Projeto").append(SEP)
           .append("Prioridade").append(SEP)
           .append("Status").append(SEP)
           .append("Recorrente").append(SEP)
           .append("Data Limite").append(SEP)
           .append("Criado em").append("\n");

        for (RoutineResponse r : routines) {
            csv.append(r.getId()).append(SEP);
            csv.append(escape(r.getName())).append(SEP);
            csv.append(escape(r.getProjectName())).append(SEP);
            csv.append(formatEnum(r.getPriority())).append(SEP);
            csv.append(formatEnum(r.getStatus())).append(SEP);
            csv.append(r.getRecurring() != null && r.getRecurring() ? "Sim" : "Nao").append(SEP);
            csv.append(formatDate(r.getDeadline())).append(SEP);
            csv.append(formatDate(r.getCreatedAt())).append("\n");
        }

        return csv.toString();
    }

    private static String formatDate(String isoDate) {
        if (isoDate == null || isoDate.isBlank()) return "";
        try {
            return LocalDateTime.parse(isoDate, ISO_FULL).format(BR_FORMAT);
        } catch (DateTimeParseException e) {
            // fallback para datas sem segundos (ex: "2026-06-09T00:00")
            try {
                return LocalDateTime.parse(isoDate).format(BR_FORMAT);
            } catch (DateTimeParseException ex) {
                return isoDate;
            }
        }
    }

    private static String formatEnum(String value) {
        if (value == null) return "";
        return switch (value) {
            case "PENDING" -> "Pendente";
            case "IN_PROGRESS" -> "Em Progresso";
            case "COMPLETED" -> "Concluida";
            case "CANCELLED" -> "Cancelada";
            case "HIGH" -> "Alta";
            case "MEDIUM" -> "Media";
            case "LOW" -> "Baixa";
            default -> value;
        };
    }

    private static String escape(String value) {
        if (value == null) return "";
        if (value.contains(SEP) || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
