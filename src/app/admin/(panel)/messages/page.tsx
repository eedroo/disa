import { Card, PageTitle } from "@/components/admin/ui";
import { listMessages } from "@/lib/admin/queries";
import { MessageList } from "./MessageList";

export default async function MessagesPage() {
  const messages = await listMessages();
  return (
    <>
      <PageTitle title="Messages" description="Everything sent through the contact form, newest first. Reply by email; mark as read to keep track." />
      {messages.length === 0 ? (
        <Card>
          <p className="text-sm text-ink/60">No messages yet.</p>
        </Card>
      ) : (
        <MessageList messages={messages} />
      )}
    </>
  );
}
