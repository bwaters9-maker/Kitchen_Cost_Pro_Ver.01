import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react';

const CHEF_IMAGE = "https://media.base44.com/images/public/69f93d21a89dece4e31e336c/fb7dd2eeb_Gemini_Generated_Image_966sug966sug966s.png";
const VIVIENNE_IMAGE = "https://media.base44.com/images/public/69f93d21a89dece4e31e336c/36df60967_image.png";

const chefInsights = [
  {
    category: "Seasonal Sourcing",
    insight: "Our menu philosophy starts at the farmers' market. What's peak right now drives what we put on the plate — that's the difference between a good dish and a great one.",
    cta: { label: "View Ingredients →", path: "/ingredients" },
  },
  {
    category: "Recipe Cost",
    insight: "If your food cost is creeping above 32%, start with your proteins. A small trim in portion size, applied consistently, can recover serious margin over a full week of service.",
    cta: { label: "Review Recipes →", path: "/recipes" },
  },
  {
    category: "Small Plates Strategy",
    insight: "Our award-winning small plates work because they're bold, shareable, and high-margin. Build your menu around 3–4 standout small plates that guests talk about on the way out.",
    cta: { label: "View Menu →", path: "/menu" },
  },
  {
    category: "Menu Development",
    insight: "New American eclectic means freedom — but with discipline. Every dish needs a strong flavor anchor, a textural contrast, and a reason to be on the menu. No passengers.",
    cta: { label: "Build a Collection →", path: "/collections" },
  },
  {
    category: "Catering",
    insight: "For Gallery events and private dining, pre-portion and pre-stage everything possible. Execution under pressure is about eliminating decisions at showtime.",
    cta: { label: "View Catering →", path: "/catering" },
  },
  {
    category: "Vendor Relationships",
    insight: "We've built Bacchus's reputation on sourcing. Know your farmers by name. The best product doesn't always go to the highest bidder — it goes to the most loyal buyer.",
    cta: { label: "Manage Vendors →", path: "/vendors" },
  },
];

const vivienneInsights = [
  {
    category: "Guest Experience",
    insight: "The goal is to ensure every guest feels like the center of the universe. Brief your floor staff before each service with one specific VIP or special occasion table — and own it.",
    cta: { label: "View Schedule →", path: "/schedule" },
  },
  {
    category: "Staff Scheduling",
    insight: "A-Team Standard: never schedule your weakest server on a peak night. Rotate your high performers strategically across Friday and Saturday to anchor every section.",
    cta: { label: "View Staff Schedule →", path: "/schedule" },
  },
  {
    category: "Service Recovery",
    insight: "When something goes wrong at a table, the first 60 seconds are everything. Acknowledge, empathize, act — in that order. A recovered guest becomes your most loyal one.",
    cta: { label: "View Dashboard →", path: "/" },
  },
  {
    category: "Special Occasions",
    insight: "Birthday and anniversary guests spend 22% more on average. Flag them in reservations, brief the team, and have a surprise ready. Enlightened Hospitality pays for itself.",
    cta: { label: "View Calendar →", path: "/calendar" },
  },
  {
    category: "FOH & Kitchen Collaboration",
    insight: "Effective collaboration with the kitchen guarantees an unforgettable milestone. Hold a 5-minute pre-service sync with Chefington on any 86'd items, specials, or pacing concerns.",
    cta: { label: "Chat with Chefington →", path: "/chef" },
  },
  {
    category: "Waitlist Management",
    insight: "Guests don't mind waiting — they mind not knowing. Give honest, slightly conservative wait times, update them proactively, and they will arrive at the table already impressed.",
    cta: { label: "View Operations →", path: "/" },
  },
];

function InsightCarousel({ character, image, insights, accentClass, badgeClass, chatPath }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex(i => (i + 1) % insights.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [insights.length]);

  const current = insights[index];

  const prev = () => setIndex(i => (i - 1 + insights.length) % insights.length);
  const next = () => setIndex(i => (i + 1) % insights.length);

  return (
    <div className="bg-card border border-border rounded-xl p-5 flex flex-col gap-4">
      {/* Character header */}
      <div className="flex items-center gap-3">
        <img
          src={image}
          alt={character}
          className="w-14 h-14 rounded-full object-cover object-top border-2 border-border shadow-sm"
        />
        <div>
          <p className="font-bold font-display text-sm leading-tight">{character}</p>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${badgeClass}`}>
            {current.category}
          </span>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <button onClick={prev} className="p-1 rounded hover:bg-secondary transition-colors">
            <ChevronLeft className="w-4 h-4 text-muted-foreground" />
          </button>
          <span className="text-xs text-muted-foreground w-10 text-center">{index + 1}/{insights.length}</span>
          <button onClick={next} className="p-1 rounded hover:bg-secondary transition-colors">
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Insight text */}
      <p className="text-sm text-foreground leading-relaxed flex-1">
        "{current.insight}"
      </p>
      <p className="text-xs text-muted-foreground italic">
        If you need anything else, don't hesitate to ask.
      </p>

      {/* CTA + chat button + dots */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Link
            to={current.cta.path}
            className={`text-xs font-medium hover:underline underline-offset-2 ${accentClass}`}
          >
            {current.cta.label}
          </Link>
          <Link
            to={chatPath}
            className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border transition-colors hover:opacity-80 ${badgeClass}`}
          >
            <MessageCircle className="w-3 h-3" />
            Chat with {character.split(' ')[0]}
          </Link>
        </div>
        <div className="flex gap-1 shrink-0">
          {insights.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              className={`w-1.5 h-1.5 rounded-full transition-colors ${i === index ? accentClass.replace('text-', 'bg-') : 'bg-border'}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CharacterInsightCard() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <InsightCarousel
        character="Chefington"
        image={CHEF_IMAGE}
        insights={chefInsights}
        accentClass="text-primary"
        badgeClass="bg-primary/10 text-primary"
        chatPath="/chef"
      />
      <InsightCarousel
        character="Vivienne"
        image={VIVIENNE_IMAGE}
        insights={vivienneInsights}
        accentClass="text-amber-700"
        badgeClass="bg-amber-100 text-amber-800"
        chatPath="/hostess"
      />
    </div>
  );
}