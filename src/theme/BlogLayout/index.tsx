import React, { type ReactNode } from 'react';
import BlogLayout from '@theme-original/BlogLayout';
import type { Props } from '@theme/BlogLayout';
import NewsletterSignup from '@site/src/components/NewsletterSignup';

// Hidden until the newsletter is set up on Buttondown: the form would post to
// a newsletter that doesn't exist yet. The component is kept as is; set this
// to true to show the sign-up under every blog page again.
const SHOW_NEWSLETTER_SIGNUP = false;

// Wraps the stock blog layout (blog index, each post, tag pages) to put the
// newsletter sign-up under the content, so every blog page offers it.
export default function BlogLayoutWrapper({ children, ...props }: Props): ReactNode {
  return (
    <BlogLayout {...props}>
      {children}
      {SHOW_NEWSLETTER_SIGNUP && <NewsletterSignup />}
    </BlogLayout>
  );
}
