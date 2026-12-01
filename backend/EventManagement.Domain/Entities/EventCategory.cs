using EventManagement.Domain.Common;

namespace EventManagement.Domain.Entities;

public class EventCategory : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;

    // Navigation properties
    public virtual ICollection<Event> Events { get; set; } = new List<Event>();
}
