import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

const NotFound = () => (
  <div className="container">
    <h1>Page not found</h1>
    <p>
      There is nothing here. See <Link href="/">all articles</Link> instead.
    </p>
  </div>
);

export default NotFound;
