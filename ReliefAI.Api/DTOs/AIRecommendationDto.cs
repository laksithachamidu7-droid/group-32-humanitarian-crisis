namespace ReliefAI.Api.DTOs;

public class AIRecommendationDto
{
    public int RequestId { get; set; }

    public string Priority { get; set; } = "";

    public string Reason { get; set; } = "";

    public List<string> RecommendedResources { get; set; } = new();

    public List<string> RecommendedShelters { get; set; } = new();

    public List<string> RecommendedVolunteers { get; set; } = new();

    public DateTime GeneratedAt { get; set; } = DateTime.UtcNow;
}
