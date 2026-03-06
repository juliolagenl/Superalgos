package com.devosonder.juliobotprotranslate.app.factory;

import com.devosonder.juliobotprotranslate.app.config.SuparalgosDefaultIndenter;
import com.devosonder.juliobotprotranslate.app.config.JulioBotProDefaultPrettyPrinter;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.databind.ObjectMapper;

public class ObjectMaperFactory {
    public static ObjectMapper getObjectMapper() {
        ObjectMapper objectMapper = new ObjectMapper();
        objectMapper.setSerializationInclusion(JsonInclude.Include.NON_NULL);
        JulioBotProDefaultPrettyPrinter prettyPrinter = new JulioBotProDefaultPrettyPrinter().withSpacesInObjectEntries();
        prettyPrinter.indentObjectsWith(new SuparalgosDefaultIndenter("    ", SuparalgosDefaultIndenter.SYS_LF));
        prettyPrinter.indentArraysWith(new SuparalgosDefaultIndenter("    ", "\n"));
        objectMapper.setDefaultPrettyPrinter(prettyPrinter);
        return objectMapper;
    }
}
