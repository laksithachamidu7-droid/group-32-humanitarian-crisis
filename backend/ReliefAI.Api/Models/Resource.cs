namespace ReliefAI.Api.Models
{
    public class Resource
    {
        public int ResourceId { get; set; }

        public string ResourceName { get; set; } = "";

        public string Category { get; set; } = "";

        public int Quantity { get; set; }

        public string Unit { get; set; } = "";

        public string Location { get; set; } = "";
    }
}