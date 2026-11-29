using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ReliefAI.Api.Data;
using ReliefAI.Api.DTOs;
using ReliefAI.Api.Models;
using System.Data;

namespace ReliefAI.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class ShelterAllocationsController : ControllerBase
{
    private readonly ReliefAIDbContext _context;

    public ShelterAllocationsController(ReliefAIDbContext context)
    {
        _context = context;
    }

    // GET: api/ShelterAllocations
    [HttpGet]
    public async Task<IActionResult> GetAllocations()
    {
        var allocations = await _context.ShelterAllocations
            .AsNoTracking()
            .Select(a => new
            {
                a.AllocationId,
                a.ShelterId,
                a.RequestId,
                a.PeopleAllocated,
                a.AllocatedAt,
                a.Shelter.ShelterName
            })
            .ToListAsync();

        return Ok(allocations);
    }

    // POST: api/ShelterAllocations
    [HttpPost]
    public async Task<IActionResult> CreateAllocation(
        CreateShelterAllocationDto dto)
    {
        await using var transaction =
            await _context.Database.BeginTransactionAsync(
                IsolationLevel.Serializable);

        try
        {
            var request = await _context.AssistanceRequests
                .AsNoTracking()
                .FirstOrDefaultAsync(r =>
                    r.RequestId == dto.RequestId);

            if (request == null)
                return NotFound("Assistance request not found.");

            if (request.Status != "Approved")
                return BadRequest(
                    "Only approved requests can receive shelter allocations.");

            if (dto.PeopleAllocated != request.PeopleAffected)
                return BadRequest(
                    "Allocation must cover all people in the request.");

            var duplicate = await _context.ShelterAllocations
                .AnyAsync(a => a.RequestId == dto.RequestId);

            if (duplicate)
                return Conflict(
                    "This request already has a shelter allocation.");

            var shelter = await _context.Shelters
                .AsNoTracking()
                .FirstOrDefaultAsync(s =>
                    s.ShelterId == dto.ShelterId);

            if (shelter == null)
                return NotFound("Shelter not found.");

            var updated = await _context.Shelters
                .Where(s =>
                    s.ShelterId == dto.ShelterId &&
                    s.Capacity - s.CurrentOccupancy >=
                    dto.PeopleAllocated)
                .ExecuteUpdateAsync(setters =>
                    setters.SetProperty(
                        s => s.CurrentOccupancy,
                        s => s.CurrentOccupancy +
                             dto.PeopleAllocated));

            if (updated == 0)
                return Conflict("Insufficient shelter capacity.");

            var allocation = new ShelterAllocation
            {
                ShelterId = dto.ShelterId,
                RequestId = dto.RequestId,
                PeopleAllocated = dto.PeopleAllocated,
                AllocatedAt = DateTime.UtcNow
            };

            _context.ShelterAllocations.Add(allocation);

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return StatusCode(201, new
            {
                message = "Shelter allocated successfully.",
                allocation.AllocationId,
                allocation.ShelterId,
                allocation.RequestId,
                allocation.PeopleAllocated,
                allocation.AllocatedAt
            });
        }
        catch (DbUpdateException ex) when (
            ex.InnerException is Microsoft.Data.SqlClient.SqlException sqlEx &&
            (sqlEx.Number == 2601 || sqlEx.Number == 2627))
        {
            await transaction.RollbackAsync();

            return Conflict(
                "This request already has a shelter allocation.");
        }
        catch (Exception ex) when (
            ex is Microsoft.Data.SqlClient.SqlException { Number: 1205 } ||
            ex.InnerException is Microsoft.Data.SqlClient.SqlException
                { Number: 1205 })
        {
            return Conflict(
                "Concurrent allocation detected. Please retry.");
        }
    }
}