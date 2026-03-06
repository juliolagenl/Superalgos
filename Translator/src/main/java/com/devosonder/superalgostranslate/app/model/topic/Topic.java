package com.devosonder.juliobotprotranslate.app.model.topic;

import com.devosonder.juliobotprotranslate.app.model.common.Definition;
import com.devosonder.juliobotprotranslate.app.model.common.Paragraph;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;

@Getter
@Setter
@JsonPropertyOrder({"topic", "pageNumber", "type", "definition", "paragraphs"})
public class Topic {
    public String topic;
    public String pageNumber;
    public String type;
    public Definition definition;
    public ArrayList<Paragraph> paragraphs;
}
