using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ReliefAI.Api.Data;
using ReliefAI.Api.DTOs;
using ReliefAI.Api.Models;

namespace ReliefAI.Api.Controllers;

[ApiController]
[Authorize(Roles = "Admin,Volunteer")]
[Route("api/[controller]")]
public class VolunteerAssignmentsController : ControllerBase
{
    private readonly ReliefAIDbContext _context;

    public VolunteerAssignmentsController(ReliefAIDbContext context)
    {
        _context = context;
    }

    // GET: api/VolunteerAssignments
    [HttpGet]
    public async Task<IActionResult> GetAssignments()
    {
        var query = _context.VolunteerAssignments
            .AsNoTracking()
            .AsQueryable();

        if (!User.IsInRole("Admin"))
        {
            if (!int.TryParse(
                User.FindFirstValue(ClaimTypes.NameIdentifier),
                out int userId))
            {
                return Unauthorized();
            }

            query = query.Where(a =>
                a.Volunteer.UserId == userId);
        }

        var assignments = await query
            .Select(a => new
            {
                a.AssignmentId,
                a.VolunteerId,
                a.RequestId,
                a.TaskDescription,
                a.Status,
                a.AssignedAt
            })
            .ToListAsync();

        return Ok(assignments);
    }

    // GET: api/VolunteerAssignments/1
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetAssignment(int id)
    {
        var query = _context.VolunteerAssignments
            .AsNoTracking()
            .Where(a => a.AssignmentId == id);

        if (!User.IsInRole("Admin"))
        {
            if (!int.TryParse(
                User.FindFirstValue(ClaimTypes.NameIdentifier),
                out int userId))
            {
                return Unauthorized();
            }

            query = query.Where(a =>
                a.Volunteer.UserId == userId);
        }

        var assignment = await query
            .Select(a => new
            {
                a.AssignmentId,
                a.VolunteerId,
                a.RequestId,
                a.TaskDescription,
                a.Status,
                a.AssignedAt
            })
            .FirstOrDefaultAsync();

        if (assignment == null)
            return NotFound("Assignment not found.");

        return Ok(assignment);
    }

    // POST: api/VolunteerAssignments
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateAssignment(
        CreateVolunteerAssignmentDto dto)
    {
        var volunteer = await _context.Volunteers
            .AsNoTracking()
            .FirstOrDefaultAsync(v =>
                v.VolunteerId == dto.VolunteerId);

        if (volunteer == null)
            return NotFound("Volunteer not found.");

        if (!string.Equals(
            volunteer.Availability,
            "Available",
            StringComparison.OrdinalIgnoreCase))
        {
            return Conflict("Volunteer is not available.");
        }

        var validRole = await _context.Users
            .AnyAsync(u =>
                u.UserId == volunteer.UserId &&
                u.Role.RoleName == "Volunteer");

        if (!validRole)
            return BadRequest("Invalid volunteer role.");

        var request = await _context.AssistanceRequests
    .AsNoTracking()
    .FirstOrDefaultAsync(r => r.RequestId == dto.RequestId);

if (request == null)
    return NotFound("Assistance request not found.");

if (request.Status != "Approved")
    return BadRequest("Only approved requests can be assigned to volunteers.");

        var duplicate = await _context.VolunteerAssignments
            .AnyAsync(a =>
                a.VolunteerId == dto.VolunteerId &&
                a.RequestId == dto.RequestId &&
                (a.Status == "Assigned" ||
                 a.Status == "Accepted"));

        if (duplicate)
            return Conflict("Active assignment already exists.");

        var assignment = new VolunteerAssignment
        {
            VolunteerId = dto.VolunteerId,
            RequestId = dto.RequestId,
            TaskDescription = dto.TaskDescription,
            Status = "Assigned",
            AssignedAt = DateTime.UtcNow
        };

        _context.VolunteerAssignments.Add(assignment);

        try
{
    await _context.SaveChangesAsync();
}
catch (DbUpdateException ex) when (
    ex.InnerException is Microsoft.Data.SqlClient.SqlException sqlEx &&
    (sqlEx.Number == 2601 || sqlEx.Number == 2627) &&
    sqlEx.Message.Contains("UX_VolunteerAssignments_Active"))
{
    return Conflict("Active assignment already exists.");
}

        return CreatedAtAction(
            nameof(GetAssignment),
            new { id = assignment.AssignmentId },
            new
            {
                assignment.AssignmentId,
                assignment.VolunteerId,
                assignment.RequestId,
                assignment.TaskDescription,
                assignment.Status,
                assignment.AssignedAt
            });
    }

    // PUT: api/VolunteerAssignments/1/status
    [HttpPut("{id:int}/status")]
    [Authorize(Roles = "Volunteer")]
    public async Task<IActionResult> UpdateStatus(
        int id,
        UpdateAssignmentStatusDto dto)
    {
        if (!int.TryParse(
            User.FindFirstValue(ClaimTypes.NameIdentifier),
            out int userId))
        {
            return Unauthorized();
        }

        var assignment = await _context.VolunteerAssignments
            .AsNoTracking()
            .Where(a => a.AssignmentId == id)
            .Select(a => new
            {
                a.Status,
                OwnerId = a.Volunteer.UserId
            })
            .FirstOrDefaultAsync();

        if (assignment == null)
            return NotFound("Assignment not found.");

        if (assignment.OwnerId != userId)
            return Forbid();

        bool validTransition =
            (assignment.Status == "Assigned" &&
                (dto.Status == "Accepted" ||
                 dto.Status == "Rejected"))
            ||
            (assignment.Status == "Accepted" &&
                dto.Status == "Completed");

        if (!validTransition)
            return BadRequest("Invalid status transition.");

        var updatedRows = await _context.VolunteerAssignments
            .Where(a =>
                a.AssignmentId == id &&
                a.Volunteer.UserId == userId &&
                a.Status == assignment.Status)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(a => a.Status, dto.Status));

        if (updatedRows == 0)
            return Conflict("Assignment status has changed.");

        return NoContent();
    }
}