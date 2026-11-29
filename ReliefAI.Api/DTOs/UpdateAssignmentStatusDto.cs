using System.ComponentModel.DataAnnotations;

namespace ReliefAI.Api.DTOs;

public class UpdateAssignmentStatusDto
{
    [Required]
    [RegularExpression("^(Accepted|Completed|Rejected)$")]
    public string Status { get; set; } = string.Empty;
}