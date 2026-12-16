import { CheckCircle2, CircleAlert, TriangleAlert } from "lucide-react";

import { FieldWrapper, describedBy } from "@/components/form/field-primitives";
import { Checkbox, Input, Textarea } from "@/components/form/inputs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/form/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Section, SectionHeading } from "@/components/ui/section";

import type { Metadata } from "next";

// A working reference for designers and developers; not for search engines.
export const metadata: Metadata = {
  title: "Style guide",
  robots: { index: false, follow: false },
};

const COLOURS = [
  ["background", "bg-background"],
  ["surface", "bg-surface"],
  ["surface-raised", "bg-surface-raised"],
  ["border", "bg-border"],
  ["foreground", "bg-foreground"],
  ["muted", "bg-muted"],
  ["primary", "bg-primary"],
  ["primary-subtle", "bg-primary-subtle"],
  ["danger", "bg-danger"],
  ["success", "bg-success"],
  ["warning", "bg-warning"],
] as const;

/** Every token and component, in the current theme. Switch theme in the header to compare. */
export default function StyleGuidePage() {
  return (
    <main id="main" className="flex-1">
      <Section labelledBy="style-guide-title" className="pb-0 md:pb-0">
        <h1 id="style-guide-title" className="text-display">
          Style guide
        </h1>
        <p className="mt-4 max-w-prose text-muted">
          Tokens and components from <code>src/app/globals.css</code> and{" "}
          <code>src/components/</code>. Use the theme switch in the header to see dark mode.
        </p>
      </Section>

      <Section labelledBy="colours-title">
        <SectionHeading
          id="colours-title"
          title="Colours"
          intro="Change them in globals.css; components follow."
        />
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {COLOURS.map(([name, className]) => (
            <li key={name} className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className={`size-10 shrink-0 rounded-control border border-border ${className}`}
              />
              <code className="text-small">{name}</code>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="type-title" className="bg-surface">
        <SectionHeading id="type-title" title="Type" />
        <div className="mt-8 flex flex-col gap-4">
          <p className="text-display">Display</p>
          <p className="text-h2">Heading 2</p>
          <p className="text-h3">Heading 3</p>
          <p>Body text never goes below 16px and keeps lines under 68 characters.</p>
          <p className="text-small text-muted">Small, muted text for hints and captions.</p>
        </div>
      </Section>

      <Section labelledBy="buttons-title">
        <SectionHeading id="buttons-title" title="Buttons and badges" />
        <div className="mt-8 flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Delete</Button>
          <Button variant="link">Link</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Badge>Neutral</Badge>
          <Badge variant="primary">New</Badge>
          <Badge variant="success">
            <CheckCircle2 aria-hidden="true" /> Sent
          </Badge>
          <Badge variant="warning">
            <TriangleAlert aria-hidden="true" /> Pending
          </Badge>
          <Badge variant="danger">
            <CircleAlert aria-hidden="true" /> Failed
          </Badge>
        </div>
      </Section>

      <Section labelledBy="cards-title" className="bg-surface">
        <SectionHeading id="cards-title" title="Cards and dialog" />
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <Card>
            <CardTitle>Default card</CardTitle>
            <CardDescription>Raised, with a soft shadow.</CardDescription>
          </Card>
          <Card variant="muted">
            <CardTitle>Muted card</CardTitle>
            <CardDescription>Flat, for grids of short items.</CardDescription>
          </Card>
          <Card>
            <CardTitle>Dialog</CardTitle>
            <CardDescription>Focus moves in, Escape closes, focus returns.</CardDescription>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="self-start">
                  Open dialog
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogTitle>Delete this item?</DialogTitle>
                <DialogDescription>This can&apos;t be undone.</DialogDescription>
                <div className="mt-2 flex justify-end gap-3">
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button variant="danger">Delete</Button>
                  </DialogClose>
                </div>
              </DialogContent>
            </Dialog>
          </Card>
        </div>
      </Section>

      <Section labelledBy="forms-title">
        <SectionHeading
          id="forms-title"
          title="Form fields"
          intro="Label, hint and error are wired for screen readers."
        />
        <div className="mt-8 grid max-w-xl gap-6">
          <FieldWrapper id="sg-name" label="Full name">
            <Input id="sg-name" autoComplete="name" />
          </FieldWrapper>
          <FieldWrapper
            id="sg-email"
            label="Email"
            hint="We only use it to reply."
            error="Enter an email address like name@example.com."
          >
            <Input
              id="sg-email"
              type="email"
              autoComplete="email"
              hasError
              {...describedBy("sg-email", { hint: true, error: true })}
            />
          </FieldWrapper>
          <FieldWrapper id="sg-topic" label="Topic" optional>
            <Select>
              <SelectTrigger id="sg-topic">
                <SelectValue placeholder="Choose a topic" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sales">Sales</SelectItem>
                <SelectItem value="support">Support</SelectItem>
                <SelectItem value="press">Press</SelectItem>
              </SelectContent>
            </Select>
          </FieldWrapper>
          <FieldWrapper id="sg-message" label="Message">
            <Textarea id="sg-message" />
          </FieldWrapper>
          <div className="flex min-h-11 items-center gap-3">
            <Checkbox id="sg-updates" name="updates" />
            <label htmlFor="sg-updates">Send me occasional updates</label>
          </div>
        </div>
      </Section>
    </main>
  );
}
