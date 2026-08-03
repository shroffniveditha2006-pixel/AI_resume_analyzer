package com.smartresume.analyzer.dto;

import java.util.List;
import java.util.Map;

public class AnalysisResponse {
    private String fileName;
    private long fileSize;
    private String jobTitle;
    private String jobCompany;
    private String jobDescription;
    private int atsScore;
    private Map<String, Integer> sectionScores;
    private List<String> matchedSkills;
    private List<String> missingSkills;
    private List<String> suggestions;
    private List<String> strengths;
    private List<Map<String, Object>> keywordFrequency;
    private List<Map<String, Object>> qualityBreakdown;

    public AnalysisResponse() {}

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public long getFileSize() { return fileSize; }
    public void setFileSize(long fileSize) { this.fileSize = fileSize; }

    public String getJobTitle() { return jobTitle; }
    public void setJobTitle(String jobTitle) { this.jobTitle = jobTitle; }

    public String getJobCompany() { return jobCompany; }
    public void setJobCompany(String jobCompany) { this.jobCompany = jobCompany; }

    public String getJobDescription() { return jobDescription; }
    public void setJobDescription(String jobDescription) { this.jobDescription = jobDescription; }

    public int getAtsScore() { return atsScore; }
    public void setAtsScore(int atsScore) { this.atsScore = atsScore; }

    public Map<String, Integer> getSectionScores() { return sectionScores; }
    public void setSectionScores(Map<String, Integer> sectionScores) { this.sectionScores = sectionScores; }

    public List<String> getMatchedSkills() { return matchedSkills; }
    public void setMatchedSkills(List<String> matchedSkills) { this.matchedSkills = matchedSkills; }

    public List<String> getMissingSkills() { return missingSkills; }
    public void setMissingSkills(List<String> missingSkills) { this.missingSkills = missingSkills; }

    public List<String> getSuggestions() { return suggestions; }
    public void setSuggestions(List<String> suggestions) { this.suggestions = suggestions; }

    public List<String> getStrengths() { return strengths; }
    public void setStrengths(List<String> strengths) { this.strengths = strengths; }

    public List<Map<String, Object>> getKeywordFrequency() { return keywordFrequency; }
    public void setKeywordFrequency(List<Map<String, Object>> keywordFrequency) { this.keywordFrequency = keywordFrequency; }

    public List<Map<String, Object>> getQualityBreakdown() { return qualityBreakdown; }
    public void setQualityBreakdown(List<Map<String, Object>> qualityBreakdown) { this.qualityBreakdown = qualityBreakdown; }
}
