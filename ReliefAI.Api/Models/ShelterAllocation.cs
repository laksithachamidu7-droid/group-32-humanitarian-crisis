using System;

namespace ReliefAI.Api.Models;

public partial class ShelterAllocation
{
    public int AllocationId { get; set; }

    public int ShelterId { get; set; }

    public int RequestId { get; set; }

    public int PeopleAllocated { get; set; }

    public DateTime AllocatedAt { get; set; }

    public virtual Shelter Shelter { get; set; } = null!;

    public virtual AssistanceRequest Request { get; set; } = null!;
}