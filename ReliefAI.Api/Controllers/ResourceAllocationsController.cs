using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ReliefAI.Api.Data;
using ReliefAI.Api.DTOs;
using ReliefAI.Api.Models;

namespace ReliefAI.Api.Controllers;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("api/[controller]")]
public class ResourceAllocationsController : ControllerBase
{
    private readonly ReliefAIDbContext _context;

    public ResourceAllocationsController(ReliefAIDbContext context)
    {
        _context = context;
    }

    // GET: api/ResourceAllocations
    [HttpGet]
    public async Task<IActionResult> GetAllocations()
    {
        var allocations = await _context.ResourceAllocations
            .AsNoTracking()
            .Select(a => new
            {
                a.AllocationId,
                a.ResourceId,
                a.RequestId,
                a.Quantity,
                a.AllocatedAt
            })
            .ToListAsync();

        return Ok(allocations);
    }

    // GET: api/ResourceAllocations/1
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetAllocation(int id)
    {
        var allocation = await _context.ResourceAllocations
            .AsNoTracking()
            .Where(a => a.AllocationId == id)
            .Select(a => new
            {
                a.AllocationId,
                a.ResourceId,
                a.RequestId,
                a.Quantity,
                a.AllocatedAt
            })
            .FirstOrDefaultAsync();

        if (allocation == null)
            return NotFound("Allocation not found.");

        return Ok(allocation);
    }

    // POST: api/ResourceAllocations
    [HttpPost]
    public async Task<IActionResult> CreateAllocation(
        CreateResourceAllocationDto dto)
    {
        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        var request = await _context.AssistanceRequests
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.RequestId == dto.RequestId);

       if (request == null)
           return NotFound("Assistance request not found.");

       if (request.Status != "Approved")
           return BadRequest("Only approved requests can receive resources.");

        var resourceExists = await _context.Resources
            .AnyAsync(r => r.ResourceId == dto.ResourceId);

        if (!resourceExists)
            return NotFound("Resource not found.");

        var updatedRows = await _context.Resources
            .Where(r => r.ResourceId == dto.ResourceId
                && r.Quantity >= dto.Quantity)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(
                    r => r.Quantity,
                    r => r.Quantity - dto.Quantity));

        if (updatedRows == 0)
            return Conflict("Insufficient resource quantity.");

        var allocation = new ResourceAllocation
        {
            ResourceId = dto.ResourceId,
            RequestId = dto.RequestId,
            Quantity = dto.Quantity,
            AllocatedAt = DateTime.UtcNow
        };

        _context.ResourceAllocations.Add(allocation);

        await _context.SaveChangesAsync();
        await transaction.CommitAsync();

        return CreatedAtAction(
            nameof(GetAllocation),
            new { id = allocation.AllocationId },
            new
            {
                allocation.AllocationId,
                allocation.ResourceId,
                allocation.RequestId,
                allocation.Quantity,
                allocation.AllocatedAt
            });
    }
}