using System.ComponentModel.DataAnnotations;

namespace ReliefAI.Api.DTOs;

public class CreateShelterDto
{
    [Required]
    [StringLength(150)]
    public string ShelterName { get; set; } = null!;

    [Required]
    [StringLength(200)]
    public string Location { get; set; } = null!;

    [Range(-90, 90)]
    public decimal? Latitude { get; set; }

    [Range(-180, 180)]
    public decimal? Longitude { get; set; }

    [Range(1, int.MaxValue)]
    public int Capacity { get; set; }

    [Range(0, int.MaxValue)]
    public int CurrentOccupancy { get; set; } = 0;
}