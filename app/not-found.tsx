import { Compass } from "lucide-react";
import Empty from "@/components/Empty";

export default function NotFound() {
  return <Empty icon={<Compass aria-hidden className="size-6" />} title="We can't find that page" body="The place may have been removed, or the link is wrong." />;
}
