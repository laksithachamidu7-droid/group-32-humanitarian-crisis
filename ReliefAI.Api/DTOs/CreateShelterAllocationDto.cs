using System.ComponentModel.DataAnnotations;

namespace ReliefAI.Api.DTOs;

public class CreateShelterAllocationDto
{
    [Range(1, int.MaxValue)]
    public int ShelterId { get; set; }

    [Range(1, int.MaxValue)]
    public int RequestId { get; set; }

    [Range(1, int.MaxValue)]
    public int PeopleAllocated { get; set; }
}