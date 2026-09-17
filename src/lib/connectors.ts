export type ConnectorDef = {
  slug: string;
  name: string;
  description: string;
  category: "Communication" | "Marketing" | "Productivity" | "Social" | "Business" | "Dev";
};

export const CONNECTOR_CATALOG: ConnectorDef[] = [
  { slug: "gmail", name: "Gmail", description: "Send and read email, draft outreach campaigns.", category: "Communication" },
  { slug: "googlecalendar", name: "Google Calendar", description: "Schedule meetings, briefings, and reminders.", category: "Productivity" },
  { slug: "googledrive", name: "Google Drive", description: "Store and retrieve documents and reports.", category: "Productivity" },
  { slug: "googlesheets", name: "Google Sheets", description: "Read and write spreadsheets and data pipelines.", category: "Productivity" },
  { slug: "slack", name: "Slack", description: "Post updates and briefings to channels.", category: "Communication" },
  { slug: "telegram", name: "Telegram", description: "Send messages to channels, groups, and bots.", category: "Communication" },
  { slug: "whatsapp", name: "WhatsApp", description: "Send business messages to customers.", category: "Communication" },
  { slug: "notion", name: "Notion", description: "Create and update docs, wikis, and databases.", category: "Productivity" },
  { slug: "reddit", name: "Reddit", description: "Monitor communities and post content.", category: "Social" },
  { slug: "youtube", name: "YouTube", description: "Upload videos and manage your channel.", category: "Social" },
  { slug: "twitter", name: "X (Twitter)", description: "Post tweets and engage with followers.", category: "Social" },
  { slug: "linkedin", name: "LinkedIn", description: "Publish posts and manage your presence.", category: "Social" },
  { slug: "mailchimp", name: "Mailchimp", description: "Run email campaigns and audiences.", category: "Marketing" },
  { slug: "stripe", name: "Stripe", description: "Check payments, customers, and revenue.", category: "Business" },
  { slug: "github", name: "GitHub", description: "Manage repos, issues, and pull requests.", category: "Dev" },
  { slug: "browserbase", name: "Web Research", description: "Search the web and read pages for research tasks.", category: "Dev" },
];
