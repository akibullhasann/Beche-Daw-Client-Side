"use client"

import * as React from "react"
import { Pencil, Plus, Trash2 } from "lucide-react"

import { AdminOnly } from "@/components/admin-only"
import { CategoryForm } from "@/components/categories/category-form"
import { DashboardPageHeader } from "@/components/dashboard-page-header"
import { StatusNotice, type NoticeTone } from "@/components/status-notice"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { UserAvatar } from "@/components/user-avatar"
import { requestCategories, type AdminCategory } from "@/lib/admin-categories"

export default function AdminCategoriesPage() {
  return (
    <AdminOnly message="Only admins can manage categories.">
      <CategoriesView />
    </AdminOnly>
  )
}

function CategoriesView() {
  const [categories, setCategories] = React.useState<AdminCategory[] | null>(
    null
  )
  const [loadFailed, setLoadFailed] = React.useState(false)
  const [notice, setNotice] = React.useState<{
    tone: NoticeTone
    text: string
  } | null>(null)
  const [formOpen, setFormOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<AdminCategory | null>(null)
  const [confirmId, setConfirmId] = React.useState<string | null>(null)
  const [savingId, setSavingId] = React.useState<string | null>(null)

  const load = React.useCallback(
    () =>
      requestCategories<AdminCategory[]>()
        .then((data) => {
          setCategories(data)
          setLoadFailed(false)
        })
        .catch(() => setLoadFailed(true)),
    []
  )

  React.useEffect(() => {
    void load()
  }, [load])

  function openForm(category: AdminCategory | null) {
    setEditing(category)
    setNotice(null)
    setFormOpen(true)
  }

  // Runs one row action (activate, deactivate or delete), then reloads the list.
  async function runAction(
    category: AdminCategory,
    action: () => Promise<unknown>,
    message: string
  ) {
    setSavingId(category._id)
    setNotice(null)
    try {
      await action()
      await load()
      setNotice({ tone: "success", text: `${category.name}: ${message}` })
    } catch (error) {
      setNotice({
        tone: "error",
        text: error instanceof Error ? error.message : "Something went wrong.",
      })
    } finally {
      setSavingId(null)
      setConfirmId(null)
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <DashboardPageHeader
        title="Manage Categories"
        description="Add, edit and organise the categories sellers list under."
        action={
          <Button onClick={() => openForm(null)}>
            <Plus aria-hidden="true" />
            Add category
          </Button>
        }
      />

      {notice && (
        <StatusNotice
          tone={notice.tone}
          role={notice.tone === "error" ? "alert" : "status"}
          className="mt-4"
        >
          {notice.text}
        </StatusNotice>
      )}

      {loadFailed && (
        <StatusNotice tone="error" role="alert" className="mt-4">
          <p>Could not load categories.</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-2"
            onClick={() => void load()}
          >
            Retry
          </Button>
        </StatusNotice>
      )}

      {!categories ? (
        !loadFailed && <Skeleton className="mt-6 h-96 w-full rounded-xl" />
      ) : (
        <Card className="mt-6">
          <CardContent>
            {categories.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                No categories yet. Add your first one.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
                      <th className="py-3 pr-4">Category</th>
                      <th className="px-4 py-3">Listings</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="py-3 pl-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((category) => {
                      const saving = savingId === category._id
                      return (
                        <tr
                          key={category._id}
                          className="border-b border-border last:border-0"
                        >
                          <td className="max-w-sm py-3 pr-4">
                            <div className="flex items-center gap-3">
                              <UserAvatar
                                name={category.name}
                                image={category.image}
                                className="size-11 shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="font-medium break-words">
                                  {category.name}
                                </p>
                                <p className="text-xs break-words text-muted-foreground">
                                  {category.description}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">{category.listingCount}</td>
                          <td className="px-4 py-3">
                            <Badge
                              variant={
                                category.isActive ? "default" : "secondary"
                              }
                            >
                              {category.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </td>
                          <td className="py-3 pl-4">
                            {confirmId === category._id ? (
                              <div className="flex items-center justify-end gap-2">
                                <span>Delete for good?</span>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  disabled={saving}
                                  onClick={() =>
                                    void runAction(
                                      category,
                                      () =>
                                        requestCategories(
                                          `/${category._id}`,
                                          "DELETE"
                                        ),
                                      "deleted."
                                    )
                                  }
                                >
                                  Yes, delete
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  disabled={saving}
                                  onClick={() => setConfirmId(null)}
                                >
                                  Cancel
                                </Button>
                              </div>
                            ) : (
                              <div className="flex justify-end gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={saving}
                                  onClick={() => openForm(category)}
                                >
                                  <Pencil aria-hidden="true" />
                                  Edit
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={saving}
                                  onClick={() =>
                                    void runAction(
                                      category,
                                      () =>
                                        requestCategories(
                                          `/${category._id}`,
                                          "PATCH",
                                          { isActive: !category.isActive }
                                        ),
                                      category.isActive
                                        ? "deactivated."
                                        : "activated."
                                    )
                                  }
                                >
                                  {category.isActive
                                    ? "Deactivate"
                                    : "Activate"}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  disabled={saving || category.listingCount > 0}
                                  title={
                                    category.listingCount > 0
                                      ? "Categories with listings cannot be deleted"
                                      : undefined
                                  }
                                  onClick={() => setConfirmId(category._id)}
                                >
                                  <Trash2 aria-hidden="true" />
                                  Delete
                                </Button>
                              </div>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Sheet open={formOpen} onOpenChange={setFormOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>
              {editing ? "Edit category" : "Add category"}
            </SheetTitle>
            <SheetDescription>
              Inactive categories stay saved but are marked as not in use.
            </SheetDescription>
          </SheetHeader>
          <CategoryForm
            category={editing}
            onSaved={(name) => {
              setFormOpen(false)
              setNotice({ tone: "success", text: `${name}: saved.` })
              void load()
            }}
          />
        </SheetContent>
      </Sheet>
    </main>
  )
}
