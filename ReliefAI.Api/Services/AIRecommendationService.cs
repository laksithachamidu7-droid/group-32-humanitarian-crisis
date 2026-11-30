using Microsoft.EntityFrameworkCore;
using ReliefAI.Api.Data;
using ReliefAI.Api.DTOs;

namespace ReliefAI.Api.Services;

public class AIRecommendationService
{
    private readonly ReliefAIDbContext _context;

    public AIRecommendationService(ReliefAIDbContext context)
    {
        _context = context;
    }

    public async Task<AIRecommendationDto?> GenerateAsync(int requestId)
    {
        var request = await _context.AssistanceRequests
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.RequestId == requestId);

        if (request == null)
            return null;

        var result = new AIRecommendationDto
        {
            RequestId = requestId
        };

        var helpType = request.HelpType.ToLowerInvariant();
        var urgency = request.Urgency.ToLowerInvariant();

        if (urgency == "critical" || urgency == "emergency")
        {
            result.Priority = "Critical";
            result.Reason = "Critical urgency reported.";
        }
        else if (urgency == "high" || helpType.Contains("medical"))
        {
            result.Priority = "High";
            result.Reason = "High urgency or medical assistance required.";
        }
        else if (urgency == "medium")
        {
            result.Priority = "Medium";
            result.Reason = "Moderate urgency reported.";
        }
        else if (urgency == "low")
        {
            result.Priority = "Low";
            result.Reason = "Low urgency reported.";
        }
        else
        {
            result.Priority = "Review Required";
            result.Reason = "Urgency requires coordinator review.";
        }

        var keywords = new List<string>();

        if (helpType.Contains("food"))
            keywords.AddRange(new[] { "food", "rice", "meal" });

        if (helpType.Contains("water"))
            keywords.Add("water");

        if (helpType.Contains("medical"))
            keywords.AddRange(new[] { "medical", "first aid", "medicine" });

        if (helpType.Contains("shelter"))
            keywords.AddRange(new[] { "blanket", "tent", "shelter" });

        var resources = await _context.Resources
            .AsNoTracking()
            .Where(r => r.Quantity > 0)
            .ToListAsync();

        result.RecommendedResources = resources
            .Where(r => keywords.Any(k =>
                $"{r.ResourceName} {r.Category}"
                    .Contains(k, StringComparison.OrdinalIgnoreCase)))
            .OrderByDescending(r => string.Equals(
                r.Location, request.Location,
                StringComparison.OrdinalIgnoreCase))
            .ThenByDescending(r => r.Quantity)
            .Take(5)
            .Select(r => $"{r.ResourceName} - Available: {r.Quantity} {r.Unit}")
            .ToList();

        if (helpType.Contains("shelter"))
        {
            var shelters = await _context.Shelters
                .AsNoTracking()
                .Where(s => s.Capacity > s.CurrentOccupancy &&
                    s.Capacity - s.CurrentOccupancy >= request.PeopleAffected)
                .ToListAsync();

            result.RecommendedShelters = shelters
                .OrderByDescending(s => string.Equals(
                    s.Location, request.Location,
                    StringComparison.OrdinalIgnoreCase))
                .ThenByDescending(s => s.Capacity - s.CurrentOccupancy)
                .Take(3)
                .Select(s => $"{s.ShelterName} - {s.Location} - Available: {s.Capacity - s.CurrentOccupancy}")
                .ToList();
        }

        var volunteers = await _context.Volunteers
            .AsNoTracking()
            .Include(v => v.User)
            .Where(v => v.Availability == "Available" &&
                !v.VolunteerAssignments.Any(a =>
                    a.Status == "Assigned" ||
                    a.Status == "Accepted"))
            .ToListAsync();

        result.RecommendedVolunteers = volunteers
            .Where(v => !helpType.Contains("medical") ||
                (v.Skills ?? "").Contains(
                    "first aid", StringComparison.OrdinalIgnoreCase) ||
                (v.Skills ?? "").Contains(
                    "medical", StringComparison.OrdinalIgnoreCase))
            .OrderByDescending(v => string.Equals(
                v.Location, request.Location,
                StringComparison.OrdinalIgnoreCase))
            .Take(3)
            .Select(v => $"{v.User.FullName} - {v.Skills} - {v.Location}")
            .ToList();

        return result;
    }
}
