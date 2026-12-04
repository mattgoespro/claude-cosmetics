// The checklist mod's data, as its types contract declares it.
export type Item = { id: number; text: string; isDone: boolean }

// What a drawn control posts, and what a Button press does.
export type Act = { act: 'toggle' | 'delete'; id: number }
