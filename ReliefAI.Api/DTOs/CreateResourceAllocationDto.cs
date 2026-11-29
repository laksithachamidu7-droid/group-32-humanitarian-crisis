using System.ComponentModel.DataAnnotations;

namespace ReliefAI.Api.DTOs;

public class CreateResourceAllocationDto
{
    [Range(1, int.MaxValue)]
    public int ResourceId { get; set; }

    [Range(1, int.MaxValue)]
    public int RequestId { get; set; }

    [Range(1, int.MaxValue)]
    public int Quantity { get; set; }
}