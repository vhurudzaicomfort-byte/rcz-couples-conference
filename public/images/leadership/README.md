# Leadership portraits

Drop a photo in here and point the committee member at it in
`lib/conference.ts`:

```ts
{
  name: "Tendai & Unesu Bingudza",
  role: "Committee Member",
  congregation: "Pretoria",
  photo: "/images/leadership/bingudza.jpg",   // <- this line
  blurb: "...",
}
```

Guidance:

- **Square**, roughly 400x400. The card crops to a square, so a landscape
  photo loses its sides.
- **Both faces in the middle third.** The frame is small; a wide group shot
  reads as two specks.
- **Keep it under ~150 KB.** These load on phones in Zimbabwe, often on
  mobile data.

A member with no `photo` shows their initials instead, so the page never
waits on photographs.
