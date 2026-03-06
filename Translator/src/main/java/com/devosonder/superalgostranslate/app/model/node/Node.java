package com.devosonder.juliobotprotranslate.app.model.node;

import com.devosonder.juliobotprotranslate.app.model.common.Definition;
import com.devosonder.juliobotprotranslate.app.model.common.Paragraph;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;

@Getter
@Setter
@JsonPropertyOrder({"type", "definition", "paragraphs"})
public class Node {
    public String type;
    public Definition definition;
    public ArrayList<Paragraph> paragraphs;
}
