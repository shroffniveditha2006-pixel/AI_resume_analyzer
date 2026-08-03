package com.smartresume.analyzer.controller;

import com.smartresume.analyzer.dto.AnalysisResponse;
import com.smartresume.analyzer.service.AtsScoringService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/resumes")
public class AtsAnalysisController {

    private final AtsScoringService atsScoringService;

    public AtsAnalysisController(AtsScoringService atsScoringService) {
        this.atsScoringService = atsScoringService;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> healthCheck() {
        return ResponseEntity.ok(Map.of("status", "UP", "service", "SmartResume Java Spring Boot API"));
    }

    @PostMapping(value = "/analyze", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AnalysisResponse> analyzeResume(
            @RequestParam("file") MultipartFile file,
            @RequestParam("jobDescription") String jobDescription) {
        
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        AnalysisResponse response = atsScoringService.analyzeResume(file, jobDescription);
        return ResponseEntity.ok(response);
    }
}
