"use client";

import { removeAwardCategory } from "@/app/actions";

export function RemoveAwardCategoryButton({
  id,
  name,
}: {
  id: number;
  name: string;
}) {
  return (
    <form
      action={removeAwardCategory}
      onSubmit={(event) => {
        if (!window.confirm(`Remove ${name} from the ballot? Votes for this category will be deleted.`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="category_id" value={id} />
      <button className="btn btn-ghost" type="submit">Remove</button>
    </form>
  );
}
