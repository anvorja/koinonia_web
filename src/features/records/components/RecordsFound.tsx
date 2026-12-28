import { Link } from "react-router"
import { Badge } from "@/components/ui/badge"
import { membershipLabels } from "@/features/people/labels"
import type { FoundRecords } from "@/features/records/api/records"
import { roleList } from "@/lib/roles"

type Props = { items: FoundRecords["items"] }

const pathOf = (id: string) => `/administracion/fichas/${id}`

export function RecordsList({ items }: Props) {
  return (
    <ul className="divide-y panel px-5">
      {items.map((item) => (
        <li key={item.id}>
          <Link
            to={pathOf(item.id)}
            className="group flex min-h-12 flex-wrap items-baseline justify-between gap-x-6 gap-y-1 rounded-lg py-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="font-semibold break-words underline-offset-4 group-hover:underline">
              {item.legalName}
            </span>
            <span className="text-muted-foreground">
              {[
                membershipLabels[item.membership],
                item.campus && `sede ${item.campus}`,
                item.hasAccount ? "con cuenta" : "sin cuenta",
                item.roles.length > 0 && `rol: ${roleList(item.roles)}`,
              ]
                .filter(Boolean)
                .join(", ")}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** The whole row opens the file; the name is the link for the keyboard. */
export function RecordsTable({ items }: Props) {
  return (
    <div className="overflow-x-auto panel">
      <table className="w-full text-left">
        <thead className="border-b bg-muted text-muted-foreground">
          <tr>
            {[
              "Nombre",
              "Relación con la iglesia",
              "Rol",
              "Sede",
              "Cuenta",
              "Código de origen",
            ].map((name) => (
              <th key={name} scope="col" className="px-5 py-3 font-medium">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {items.map((item) => (
            <tr key={item.id} className="relative hover:bg-muted/60">
              <th scope="row" className="px-5 py-3.5 font-semibold">
                <Link
                  to={pathOf(item.id)}
                  className="rounded-sm underline-offset-4 outline-none after:absolute after:inset-0 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {item.legalName}
                </Link>
              </th>
              <td className="px-5 py-3.5">
                {membershipLabels[item.membership]}
              </td>
              <td
                className={`px-5 py-3.5 ${item.roles.length > 0 ? "" : "text-muted-foreground"}`}
              >
                {roleList(item.roles)}
              </td>
              <td className="px-5 py-3.5">{item.campus ?? "Sin sede"}</td>
              <td className="px-5 py-3.5">
                <Badge tone={item.hasAccount ? "success" : "neutral"}>
                  {item.hasAccount ? "Con cuenta" : "Sin cuenta"}
                </Badge>
              </td>
              <td className="px-5 py-3.5 text-muted-foreground tabular-nums">
                {item.sourceCode ?? "Sin código"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
