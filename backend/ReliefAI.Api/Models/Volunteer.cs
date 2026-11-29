namespace ReliefAI.Api.Models
{
    public class Volunteer
    {
        public int VolunteerId { get; set; }

        public int UserId { get; set; }

        public string? Skills { get; set; }

        public string? Availability { get; set; }

        public string? Location { get; set; }
    }
}