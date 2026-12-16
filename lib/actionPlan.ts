import { actions } from "@/lib/data";

export type ActionItem = {
  id: string; name: string; owner: string; time: string;
  urgent: boolean; important: boolean; done: boolean;
};
export type ActionRecord = {
  id: string; name: string | null; owner: string | null; time: string | null;
  urgent: boolean | null; important: boolean | null; done: boolean | null; deleted: boolean;
};
export function seedActions(): ActionItem[] {
  return actions.map((action, index) => ({
    id: `act-${index}-${action.name.slice(0, 12)}`, name: action.name, owner: action.owner,
    time: action.time, urgent: action.urgent, important: action.important, done: false,
  }));
}
export function resolveAction(record: ActionRecord): ActionItem {
  const seed = seedActions().find((item) => item.id === record.id);
  return {
    id: record.id, name: record.name ?? seed?.name ?? "", owner: record.owner ?? seed?.owner ?? "",
    time: record.time ?? seed?.time ?? "", urgent: record.urgent ?? seed?.urgent ?? false,
    important: record.important ?? seed?.important ?? false, done: record.done ?? false,
  };
}
export function mergeActions(records: ActionRecord[]): ActionItem[] {
  const saved = new Map(records.map((record) => [record.id, record]));
  const seeds = seedActions();
  const ids = new Set(seeds.map((item) => item.id));
  return [
    ...seeds.filter((item) => !saved.get(item.id)?.deleted).map((item) => saved.has(item.id) ? resolveAction(saved.get(item.id)!) : item),
    ...records.filter((record) => !ids.has(record.id) && !record.deleted && record.name).map(resolveAction),
  ];
}
