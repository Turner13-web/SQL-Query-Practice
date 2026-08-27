import React, { useMemo, useState } from "react";
import { Play, Database, RotateCcw, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const sampleData = {
  students: [
    { id: 1, name: "Alex", major: "Information Science", year: "Senior", gpa: 3.6 },
    { id: 2, name: "Maya", major: "Business", year: "Junior", gpa: 3.8 },
    { id: 3, name: "Jordan", major: "Computer Science", year: "Sophomore", gpa: 3.3 },
    { id: 4, name: "Sam", major: "Marketing", year: "Senior", gpa: 3.4 },
    { id: 5, name: "Taylor", major: "Information Science", year: "Junior", gpa: 3.9 },
  ],
  jobs: [
    { id: 1, title: "Data Analyst Intern", company: "Loenbro", salary: 25, remote: "No" },
    { id: 2, title: "Sales Development Rep", company: "Okta", salary: 32, remote: "Hybrid" },
    { id: 3, title: "Marketing Assistant", company: "Grammarly", salary: 28, remote: "Yes" },
    { id: 4, title: "Business Analyst", company: "Google Fiber", salary: 35, remote: "Hybrid" },
  ],
};

const starterQuery = "SELECT * FROM students WHERE major = 'Information Science' ORDER BY gpa DESC;";

const examples = [
  "SELECT * FROM students;",
  "SELECT name, major, gpa FROM students WHERE gpa > 3.5;",
  "SELECT * FROM students WHERE year = 'Senior';",
  "SELECT title, company, salary FROM jobs WHERE salary >= 30 ORDER BY salary DESC;",
  "SELECT * FROM jobs LIMIT 2;",
];

function parseValue(value) {
  const trimmed = value.trim();

  if ((trimmed.startsWith("'") && trimmed.endsWith("'")) || (trimmed.startsWith('"') && trimmed.endsWith('"'))) {
    return trimmed.slice(1, -1);
  }

  const numberValue = Number(trimmed);
  return Number.isNaN(numberValue) ? trimmed : numberValue;
}

function compareValues(left, operator, right) {
  switch (operator) {
    case "=":
      return String(left).toLowerCase() === String(right).toLowerCase();
    case "!=":
    case "<>":
      return String(left).toLowerCase() !== String(right).toLowerCase();
    case ">":
      return Number(left) > Number(right);
    case ">=":
      return Number(left) >= Number(right);
    case "<":
      return Number(left) < Number(right);
    case "<=":
      return Number(left) <= Number(right);
    default:
      return false;
  }
}

function runSimpleSql(query, database) {
  const cleanedQuery = query.trim().replace(/;$/, "");

  const sqlPattern = /^SELECT\s+(.+?)\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+(\w+)(?:\s+(ASC|DESC))?)?(?:\s+LIMIT\s+(\d+))?$/i;
  const match = cleanedQuery.match(sqlPattern);

  if (!match) {
    throw new Error("Invalid query. Try: SELECT * FROM students WHERE gpa > 3.5 ORDER BY gpa DESC LIMIT 3;");
  }

  const [, selectedColumnsRaw, tableNameRaw, whereRaw, orderColumn, orderDirection = "ASC", limitRaw] = match;
  const tableName = tableNameRaw.toLowerCase();
  const table = database[tableName];

  if (!table) {
    throw new Error(`Table '${tableName}' does not exist. Available tables: ${Object.keys(database).join(", ")}`);
  }

  let rows = [...table];

  if (whereRaw) {
    const whereMatch = whereRaw.match(/^(\w+)\s*(=|!=|<>|>=|<=|>|<)\s*(.+)$/i);

    if (!whereMatch) {
      throw new Error("Invalid WHERE clause. Use one condition like: WHERE gpa > 3.5");
    }

    const [, column, operator, valueRaw] = whereMatch;
    const compareTo = parseValue(valueRaw);

    if (!(column in table[0])) {
      throw new Error(`Column '${column}' does not exist in table '${tableName}'.`);
    }

    rows = rows.filter((row) => compareValues(row[column], operator, compareTo));
  }

  if (orderColumn) {
    if (!(orderColumn in table[0])) {
      throw new Error(`Column '${orderColumn}' does not exist in table '${tableName}'.`);
    }

    rows.sort((a, b) => {
      if (a[orderColumn] < b[orderColumn]) return orderDirection.toUpperCase() === "DESC" ? 1 : -1;
      if (a[orderColumn] > b[orderColumn]) return orderDirection.toUpperCase() === "DESC" ? -1 : 1;
      return 0;
    });
  }

  if (limitRaw) {
    rows = rows.slice(0, Number(limitRaw));
  }

  const selectedColumns = selectedColumnsRaw.trim() === "*"
    ? Object.keys(table[0])
    : selectedColumnsRaw.split(",").map((column) => column.trim());

  selectedColumns.forEach((column) => {
    if (!(column in table[0])) {
      throw new Error(`Column '${column}' does not exist in table '${tableName}'.`);
    }
  });

  return rows.map((row) => {
    const selectedRow = {};
    selectedColumns.forEach((column) => {
      selectedRow[column] = row[column];
    });
    return selectedRow;
  });
}

export default function SimpleSqlSandbox() {
  const [query, setQuery] = useState(starterQuery);
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");

  const tableInfo = useMemo(() => {
    return Object.entries(sampleData).map(([tableName, rows]) => ({
      tableName,
      columns: Object.keys(rows[0]),
      rowCount: rows.length,
    }));
  }, []);

  function handleRun() {
    try {
      setError("");
      const output = runSimpleSql(query, sampleData);
      setResults(output);
    } catch (err) {
      setResults([]);
      setError(err.message);
    }
  }

  function handleReset() {
    setQuery(starterQuery);
    setResults([]);
    setError("");
  }

  const columns = results.length > 0 ? Object.keys(results[0]) : [];

  return (
    <main className="min-h-screen bg-slate-50 p-6 text-slate-900">
      <div className="mx-auto max-w-6xl space-y-6">
        <section className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-slate-900 p-3 text-white shadow-sm">
              <Database size={26} />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Simple SQL Sandbox</h1>
              <p className="text-slate-600">Practice basic SELECT queries using sample in-memory tables.</p>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <Card className="rounded-2xl shadow-sm">
            <CardContent className="space-y-4 p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">Query Editor</h2>
                <div className="flex gap-2">
                  <Button onClick={handleRun} className="gap-2 rounded-xl">
                    <Play size={16} /> Run Query
                  </Button>
                  <Button onClick={handleReset} variant="outline" className="gap-2 rounded-xl">
                    <RotateCcw size={16} /> Reset
                  </Button>
                </div>
              </div>

              <textarea
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="min-h-40 w-full rounded-2xl border border-slate-300 bg-white p-4 font-mono text-sm shadow-inner outline-none focus:border-slate-900"
                spellCheck="false"
              />

              <div className="rounded-2xl bg-slate-100 p-4 text-sm text-slate-700">
                <p className="font-semibold text-slate-900">Supported syntax:</p>
                <p>SELECT columns FROM table WHERE column operator value ORDER BY column ASC/DESC LIMIT number</p>
                <p className="mt-1">Supported operators: =, !=, &lt;&gt;, &gt;, &gt;=, &lt;, &lt;=</p>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle className="mt-0.5 shrink-0" size={18} />
                  <p>{error}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm">
            <CardContent className="space-y-4 p-5">
              <h2 className="text-xl font-semibold">Database Tables</h2>
              {tableInfo.map((table) => (
                <div key={table.tableName} className="rounded-2xl border bg-white p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{table.tableName}</h3>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">{table.rowCount} rows</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{table.columns.join(", ")}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1fr_2fr]">
          <Card className="rounded-2xl shadow-sm">
            <CardContent className="space-y-3 p-5">
              <h2 className="text-xl font-semibold">Example Queries</h2>
              {examples.map((example) => (
                <button
                  key={example}
                  onClick={() => setQuery(example)}
                  className="w-full rounded-2xl border bg-white p-3 text-left font-mono text-xs text-slate-700 transition hover:border-slate-900 hover:bg-slate-100"
                >
                  {example}
                </button>
              ))}
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm">
            <CardContent className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold">Results</h2>
                <span className="text-sm text-slate-500">{results.length} rows returned</span>
              </div>

              {results.length === 0 ? (
                <div className="rounded-2xl border border-dashed bg-white p-8 text-center text-slate-500">
                  Run a query to see results here.
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border bg-white">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="bg-slate-100">
                      <tr>
                        {columns.map((column) => (
                          <th key={column} className="border-b px-4 py-3 font-semibold">
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((row, rowIndex) => (
                        <tr key={rowIndex} className="hover:bg-slate-50">
                          {columns.map((column) => (
                            <td key={column} className="border-b px-4 py-3">
                              {String(row[column])}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
