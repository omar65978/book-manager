import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card } from "@/components/Card";
import { bookSchema, type BookFormValues } from "@/lib/bookSchema";
import { GENRES } from "@/types";
import { searchBooksByTitle } from "@/api/books";
import { useCreateBook } from "@/hooks/useBooks";
import { useDebounce } from "@/hooks/useDebounce";
import { PlusIcon, TrashIcon } from "@/components/icons";

export default function AddBookPage() {
  const navigate = useNavigate();
  const createBook = useCreateBook();
  const [titleTaken, setTitleTaken] = useState(false);
  const [checkingTitle, setCheckingTitle] = useState(false);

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
  const debouncedTitle = useDebounce(titleValue, 450);

  useEffect(() => {
    const title = debouncedTitle?.trim();
    if (!title) {
      setTitleTaken(false);
      setCheckingTitle(false);
      return;
    }

    let active = true;
    const controller = new AbortController();
    setCheckingTitle(true);

    searchBooksByTitle(title, controller.signal)
      .then((matches) => {
        if (!active) return;
        const exists = matches.some(
          (book) => book.title.trim().toLowerCase() === title.toLowerCase(),
        );
        setTitleTaken(exists);
      })
      .catch(() => {
        if (active) setTitleTaken(false);
      })
      .finally(() => {
        if (active) setCheckingTitle(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [debouncedTitle]);

  const onSubmit = handleSubmit(async (values) => {
    if (titleTaken) return;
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
            <input id="title" className="input" {...register("title")} />
            {errors.title && <span className="field-error">{errors.title.message}</span>}
            {!errors.title && checkingTitle && (
              <span className="hint">Checking availability...</span>
            )}
            {!errors.title && !checkingTitle && titleTaken && (
              <span className="field-error">A book with this title already exists</span>
            )}
          </div>

          <div className="field">
            <label htmlFor="author">Author</label>
            <input id="author" className="input" {...register("author")} />
            {errors.author && <span className="field-error">{errors.author.message}</span>}
          </div>

          <div className="form-row">
            <div className="field">
              <label htmlFor="year">Year</label>
              <input
                id="year"
                type="number"
                className="input"
                {...register("year")}
              />
              {errors.year && <span className="field-error">{errors.year.message}</span>}
            </div>

            <div className="field">
              <label htmlFor="genre">Genre</label>
              <select id="genre" className="select" defaultValue="" {...register("genre")}>
                <option value="" disabled>
                  Choose a genre
                </option>
                {GENRES.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </select>
              {errors.genre && <span className="field-error">{errors.genre.message}</span>}
            </div>
          </div>

          <div className="field">
            <label htmlFor="cover">Cover image URL (optional)</label>
            <input id="cover" className="input" placeholder="https://..." {...register("cover")} />
            {errors.cover && <span className="field-error">{errors.cover.message}</span>}
          </div>

          <div className="field">
            <label>Tags (optional)</label>
            {fields.map((field, index) => (
              <div key={field.id} className="tag-row" style={{ marginBottom: "0.5rem" }}>
                <input
                  className="input"
                  placeholder="e.g. classic"
                  {...register(`tags.${index}.value` as const)}
                />
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Remove tag"
                  onClick={() => remove(index)}
                >
                  <TrashIcon width={16} height={16} />
                </button>
              </div>
            ))}
            {errors.tags && (
              <span className="field-error">Each tag must have text</span>
            )}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ alignSelf: "flex-start" }}
              onClick={() => append({ value: "" })}
            >
              <PlusIcon width={16} height={16} /> Add tag
            </button>
          </div>

          <label className="tag-row" style={{ gap: "0.5rem", cursor: "pointer" }}>
            <input type="checkbox" {...register("read")} />
            Mark as already read
          </label>

          {createBook.isError && (
            <span className="field-error">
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
