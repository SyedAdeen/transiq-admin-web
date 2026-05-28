import { formatStatusLabel } from "@/lib/utils/format";

import type { DashboardOverview, DashboardRecord } from "@/features/dashboard/types";

export type DashboardMetric = {
  label: string;
  value: number;
};

export type DashboardSection = {
  title: string;
  metrics: DashboardMetric[];
};

export type DashboardStatusItem = {
  label: string;
  value: number;
  percentage: number;
};

export type DashboardBiltyRow = {
  key: string;
  id?: string;
  biltyNumber: string;
  status?: string;
  origin: string;
  destination: string;
  createdAt?: string;
  driver: string;
  vehicle: string;
};

type MetricConfig = {
  label: string;
  globalKeys: string[];
  scopedKeys: string[];
};

const summaryConfigs: Array<{
  title: string;
  scopeAliases: string[];
  metrics: MetricConfig[];
}> = [
  {
    title: "Bilty totals",
    scopeAliases: ["bilty", "bilties", "biltysummary", "biltystats", "biltiesstats", "shipmentsummary"],
    metrics: [
      {
        label: "Total bilties",
        globalKeys: ["totalbilties", "totalbilty", "biltiestotal", "biltytotal"],
        scopedKeys: ["total", "count", "overall"],
      },
      {
        label: "Created bilties",
        globalKeys: ["createdbilties", "createdbilty"],
        scopedKeys: ["created", "new"],
      },
      {
        label: "In transit bilties",
        globalKeys: ["intransitbilties", "intransitbilty", "activebilties"],
        scopedKeys: ["intransit", "active", "inprogress"],
      },
      {
        label: "Delivered bilties",
        globalKeys: ["deliveredbilties", "deliveredbilty"],
        scopedKeys: ["delivered", "completed"],
      },
      {
        label: "Expired bilties",
        globalKeys: ["expiredbilties", "expiredbilty"],
        scopedKeys: ["expired"],
      },
    ],
  },
  {
    title: "Driver totals",
    scopeAliases: ["driver", "drivers", "driversummary", "driverstats"],
    metrics: [
      {
        label: "Total drivers",
        globalKeys: ["totaldrivers", "driverstotal"],
        scopedKeys: ["total", "count", "overall"],
      },
      {
        label: "Assigned drivers",
        globalKeys: ["assigneddrivers"],
        scopedKeys: ["assigned"],
      },
      {
        label: "Unassigned drivers",
        globalKeys: ["unassigneddrivers"],
        scopedKeys: ["unassigned", "available"],
      },
      {
        label: "Active drivers",
        globalKeys: ["activedrivers"],
        scopedKeys: ["active"],
      },
    ],
  },
  {
    title: "Vehicle totals",
    scopeAliases: ["vehicle", "vehicles", "vehiclesummary", "vehiclestats"],
    metrics: [
      {
        label: "Total vehicles",
        globalKeys: ["totalvehicles", "vehiclestotal"],
        scopedKeys: ["total", "count", "overall"],
      },
      {
        label: "Assigned vehicles",
        globalKeys: ["assignedvehicles"],
        scopedKeys: ["assigned"],
      },
      {
        label: "Unassigned vehicles",
        globalKeys: ["unassignedvehicles"],
        scopedKeys: ["unassigned", "available"],
      },
      {
        label: "In-use vehicles",
        globalKeys: ["inusevehicles", "activevehicles"],
        scopedKeys: ["inuse", "active"],
      },
    ],
  },
];

const statusSectionAliases = [
  "statusdistribution",
  "biltystatusdistribution",
  "statuscounts",
  "biltystatuscounts",
  "statuses",
];
const recentAliases = ["recentbilties", "recentbilty", "recentshipments", "recent"];
const activeAliases = ["activebilties", "activebilty", "intransitbilties", "intransitbilty", "currentbilties"];
const ignoredStatusKeys = ["total", "count", "overall", "percentage", "percent"];

export function extractSummarySections(overview: DashboardOverview): DashboardSection[] {
  return summaryConfigs
    .map((config) => {
      const scope = findSection(overview, config.scopeAliases);
      const metrics = config.metrics
        .map((metric) => ({
          label: metric.label,
          value: resolveMetricValue(overview, scope, metric),
        }))
        .filter((metric): metric is DashboardMetric => metric.value !== undefined);

      return {
        title: config.title,
        metrics,
      };
    })
    .filter((section) => section.metrics.length > 0);
}

export function extractStatusDistribution(overview: DashboardOverview): DashboardStatusItem[] {
  const arrayValues = findArray(overview, statusSectionAliases)
    .map((item) => {
      const label = readString(item, ["status", "label", "name"]);
      const value = findNumber(item, ["count", "value", "total"]);

      return label && value !== undefined ? ([label, value] as const) : undefined;
    })
    .filter((entry): entry is readonly [string, number] => Boolean(entry));
  const section = arrayValues.length ? undefined : findSection(overview, statusSectionAliases);
  const values = arrayValues.length ? arrayValues : section ? numericEntries(section) : [];
  const filteredValues = values.filter(([key]) => !ignoredStatusKeys.includes(normalizeKey(key)));

  if (!filteredValues.length) {
    const fallbackMetrics = extractSummarySections(overview)
      .find((sectionItem) => sectionItem.title === "Bilty totals")
      ?.metrics.filter((metric) => metric.value > 0 && metric.label !== "Total bilties");

    if (!fallbackMetrics?.length) {
      return [];
    }

    const total = fallbackMetrics.reduce((sum, metric) => sum + metric.value, 0);

    return fallbackMetrics.map((metric) => ({
      label: metric.label.replace(/ bilties$/i, ""),
      value: metric.value,
      percentage: total > 0 ? Math.round((metric.value / total) * 100) : 0,
    }));
  }

  const total = filteredValues.reduce((sum, [, value]) => sum + value, 0);

  return filteredValues
    .map(([key, value]) => ({
      label: formatStatusLabel(key),
      value,
      percentage: total > 0 ? Math.round((value / total) * 100) : 0,
    }))
    .sort((left, right) => right.value - left.value);
}

export function extractRecentBilties(overview: DashboardOverview) {
  return extractBiltyRows(overview, recentAliases);
}

export function extractActiveBilties(overview: DashboardOverview) {
  return extractBiltyRows(overview, activeAliases);
}

function extractBiltyRows(overview: DashboardOverview, aliases: string[]): DashboardBiltyRow[] {
  const array = findArray(overview, aliases);

  return array.map((item, index) => {
    const id = readString(item, ["id", "biltyid"]);
    const biltyNumber = readString(item, ["biltynumber", "biltyno", "number"]) ?? id ?? `Bilty ${index + 1}`;

    return {
      key: id ?? `${biltyNumber}-${index}`,
      id,
      biltyNumber,
      status: readString(item, ["status", "biltystatus"]),
      origin: readString(item, ["origin", "from", "source"]) ?? "N/A",
      destination: readString(item, ["destination", "to"]) ?? "N/A",
      createdAt: readString(item, ["createdat", "issuedat", "createdon", "date"]),
      driver:
        readString(item, ["drivername"]) ??
        readNestedString(item, ["driver"], ["name", "fullname"]) ??
        readString(item, ["driver"]) ??
        "N/A",
      vehicle:
        readString(item, ["vehiclenumber", "vehicleregistrationnumber"]) ??
        readNestedString(item, ["vehicle"], ["vehiclenumber", "number", "registrationnumber"]) ??
        readString(item, ["vehicle"]) ??
        "N/A",
    };
  });
}

function resolveMetricValue(
  overview: DashboardOverview,
  scope: DashboardRecord | undefined,
  config: MetricConfig,
) {
  const scopedValue = scope ? findNumber(scope, config.scopedKeys) : undefined;

  if (scopedValue !== undefined) {
    return scopedValue;
  }

  return findNumber(overview, config.globalKeys);
}

function findArray(input: unknown, aliases: string[], depth = 0): DashboardRecord[] {
  const record = toRecord(input);
  if (!record) {
    return [];
  }

  const direct = directMatch(record, aliases);
  if (Array.isArray(direct)) {
    return direct.map(toRecord).filter((item): item is DashboardRecord => Boolean(item));
  }

  if (depth >= 3) {
    return [];
  }

  for (const value of Object.values(record)) {
    if (Array.isArray(value)) {
      continue;
    }

    const nested = findArray(value, aliases, depth + 1);
    if (nested.length > 0) {
      return nested;
    }
  }

  return [];
}

function findSection(input: unknown, aliases: string[], depth = 0): DashboardRecord | undefined {
  const record = toRecord(input);
  if (!record) {
    return undefined;
  }

  const direct = directMatch(record, aliases);
  const directRecord = toRecord(direct);
  if (directRecord) {
    return directRecord;
  }

  if (depth >= 3) {
    return undefined;
  }

  for (const value of Object.values(record)) {
    if (Array.isArray(value)) {
      continue;
    }

    const nested = findSection(value, aliases, depth + 1);
    if (nested) {
      return nested;
    }
  }

  return undefined;
}

function findValue(input: unknown, aliases: string[], depth = 0): unknown {
  const record = toRecord(input);
  if (!record) {
    return undefined;
  }

  const direct = directMatch(record, aliases);
  if (direct !== undefined) {
    return direct;
  }

  if (depth >= 3) {
    return undefined;
  }

  for (const value of Object.values(record)) {
    if (Array.isArray(value)) {
      continue;
    }

    const nested = findValue(value, aliases, depth + 1);
    if (nested !== undefined) {
      return nested;
    }
  }

  return undefined;
}

function readString(record: DashboardRecord, aliases: string[]) {
  return toStringValue(findValue(record, aliases));
}

function readNestedString(record: DashboardRecord, parentAliases: string[], childAliases: string[]) {
  const parent = toRecord(findValue(record, parentAliases));
  if (!parent) {
    return undefined;
  }

  return toStringValue(findValue(parent, childAliases));
}

function findNumber(input: unknown, aliases: string[]) {
  return toNumber(findValue(input, aliases));
}

function numericEntries(record: DashboardRecord) {
  return Object.entries(record)
    .map(([key, value]) => {
      const numberValue = toNumber(value);
      return numberValue !== undefined ? ([key, numberValue] as const) : undefined;
    })
    .filter((entry): entry is readonly [string, number] => Boolean(entry));
}

function directMatch(record: DashboardRecord, aliases: string[]) {
  const normalizedAliases = new Set(aliases.map(normalizeKey));

  for (const [key, value] of Object.entries(record)) {
    if (normalizedAliases.has(normalizeKey(key))) {
      return value;
    }
  }

  return undefined;
}

function toRecord(value: unknown): DashboardRecord | undefined {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as DashboardRecord;
  }

  return undefined;
}

function toNumber(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return undefined;
}

function toStringValue(value: unknown) {
  if (typeof value === "string" && value.trim() !== "") {
    return value;
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  return undefined;
}

function normalizeKey(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

