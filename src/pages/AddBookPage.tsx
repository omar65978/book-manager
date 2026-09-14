import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card } from "@/components/Card";
import { bookSchema, type BookFormValues } from "@/lib/bookSchema";
import { GENRES } from "@/types";
import { useBooksQuery, useCreateBook } from "@/hooks/useBooks";
import { useDebounce } from "@/hooks/useDebounce";
import { PlusIcon, TrashIcon } from "@/components/icons";

export default function AddBookPage() {
  const navigate = useNavigate();
  const createBook = useCreateBook();
  const { data: books, isLoading: booksLoading, isError: booksError } = useBooksQuery();

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isValid, isSubmitting },
  } = useForm<BookFormValues>({
    resolver: zodResolver(bookSchema),
    mode: "onChange",
    defaultValues: {
      title: "",
      author: "",
      year: currentYearDefault(),
      genre: undefined as unknown as BookFormValues["genre"],
      read: false,
      cover: "",
      tags: [],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "tags" });
  const titleValue = watch("title");
  const debouncedTitle = useDebounce(titleValue, 350);
  const normalizedTitle = debouncedTitle.trim().toLowerCase();
  const titleTaken = useMemo(
    () =>
      Boolean(
        normalizedTitle &&
          books?.some((book) => book.title.trim().toLowerCase() === normalizedTitle),
      ),
    [books, normalizedTitle],
  );
  const checkingTitle = Boolean(normalizedTitle && booksLoading);

  const onSubmit = handleSubmit(async (values) => {
    if (titleTaken) return;
    try {
      await createBook.mutateAsync({
        title: values.title,
        author: values.author,
        year: values.year,
        genre: values.genre,
        read: values.read,
        cover: values.cover || undefined,
        tags: values.tags?.map((tag) => tag.value) ?? [],
      });
      navigate("/");
    } catch {
      return;
    }
  });

  const blockSubmit =
    !isValid || isSubmitting || createBook.isPending || checkingTitle || titleTaken;

  return (
    <div>
      <div className="page-head">
        <h1>Add a Book</h1>
        <p>Fill in the details below to add a new title to your library.</p>
      </div>

      <Card>
        <form className="form" onSubmit={onSubmit} noValidate>
          <div className="field">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              className="input"
              aria-invalid={Boolean(errors.title || titleTaken)}
              aria-describedby="title-feedback"
              {...register("title")}
            />
            <div id="title-feedback" aria-live="polite">
              {errors.title && (
                <span className="field-error" role="alert">
                  {errors.title.message}
                </span>
              )}
              {!errors.title && checkingTitle && <span className="hint">Checking availability...</span>}
              {!errors.title && !checkingTitle && titleTaken && (
                <span className="field-error" role="alert">
                  A book with this title already exists
                </span>
              )}
              {!errors.title && !checkingTitle && !titleTaken && booksError && (
                <span className="hint">Existing titles could not be checked.</span>
              )}
            </div>
          </div>

          <div className="field">
            <label htmlFor="author">Author</label>
            <input
              id="author"
              className="input"
              aria-invalid={Boolean(errors.author)}
              aria-describedby={errors.author ? "author-error" : undefined}
              {...register("author")}
            />
            {errors.author && (
              <span id="author-error" className="field-error" role="alert">
                {errors.author.message}
              </span>
            )}
          </div>

          <div className="form-row">
            <div className="field">
              <label htmlFor="year">Year</label>
              <input
                id="year"
                type="number"
                className="input"
                aria-invalid={Boolean(errors.year)}
                aria-describedby={errors.year ? "year-error" : undefined}
                {...register("year")}
              />
              {errors.year && (
                <span id="year-error" className="field-error" role="alert">
                  {errors.year.message}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="genre">Genre</label>
              <select
                id="genre"
                className="select"
                defaultValue=""
                aria-invalid={Boolean(errors.genre)}
                aria-describedby={errors.genre ? "genre-error" : undefined}
                {...register("genre")}
              >
                <option value="" disabled>
                  Choose a genre
                </option>
                {GENRES.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </select>
              {errors.genre && (
                <span id="genre-error" className="field-error" role="alert">
                  {errors.genre.message}
                </span>
              )}
            </div>
          </div>

          <div className="field">
            <label htmlFor="cover">Cover image URL (optional)</label>
            <input
              id="cover"
              className="input"
              placeholder="https://..."
              aria-invalid={Boolean(errors.cover)}
              aria-describedby={errors.cover ? "cover-error" : undefined}
              {...register("cover")}
            />
            {errors.cover && (
              <span id="cover-error" className="field-error" role="alert">
                {errors.cover.message}
              </span>
            )}
          </div>

          <div className="field">
            <span className="field-label">Tags (optional)</span>
            {fields.map((field, index) => {
              const tagError = errors.tags?.[index]?.value;
              const tagId = `tag-${field.id}`;
              return (
                <div key={field.id} className="tag-row tag-input-row">
                  <input
                    id={tagId}
                    className="input"
                    placeholder="e.g. classic"
                    aria-invalid={Boolean(tagError)}
                    aria-describedby={tagError ? `${tagId}-error` : undefined}
                    {...register(`tags.${index}.value` as const)}
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Remove tag ${index + 1}`}
                    title="Remove tag"
                    onClick={() => remove(index)}
                  >
                    <TrashIcon width={16} height={16} />
                  </button>
                  {tagError && (
                    <span id={`${tagId}-error`} className="field-error" role="alert">
                      {tagError.message}
                    </span>
                  )}
                </div>
              );
            })}
            <button
              type="button"
              className="btn btn-ghost btn-sm align-start"
              onClick={() => append({ value: "" })}
            >
              <PlusIcon width={16} height={16} /> Add tag
            </button>
          </div>

          <label className="checkbox-label">
            <input type="checkbox" {...register("read")} />
            Mark as already read
          </label>

          {createBook.isError && (
            <span className="field-error" role="alert">
              Could not save the book. Please try again.
            </span>
          )}

          <div className="tag-row">
            <button type="submit" className="btn btn-primary" disabled={blockSubmit}>
              {createBook.isPending ? "Saving..." : "Add book"}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => navigate("/")}>
              Cancel
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}

function currentYearDefault() {
  return new Date().getFullYear();
}
