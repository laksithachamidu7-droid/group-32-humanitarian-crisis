using System.ComponentModel.DataAnnotations;

namespace ReliefAI.Api.DTOs;

public class CreateVolunteerAssignmentDto
{
    [Range(1, int.MaxValue)]
    public int VolunteerId { get; set; }

    [Range(1, int.MaxValue)]
    public int RequestId { get; set; }

    [Required]
    [StringLength(500)]
    public string TaskDescription { get; set; } = string.Empty;
}