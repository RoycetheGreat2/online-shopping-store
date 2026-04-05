import { redirect } from "next/navigation";

/** Catalog listing removed; flagship pieces live under The Collection. */
export default function ProductsIndexRedirect() {
  redirect("/collection");
}
