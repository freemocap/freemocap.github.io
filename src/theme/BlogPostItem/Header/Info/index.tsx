import React, { type ReactNode } from 'react';
import clsx from 'clsx';
import { translate } from '@docusaurus/Translate';
import { usePluralForm } from '@docusaurus/theme-common';
import { useDateTimeFormat } from '@docusaurus/theme-common/internal';
import { useBlogPost } from '@docusaurus/plugin-content-blog/client';
import type { Props } from '@theme/BlogPostItem/Header/Info';

import styles from './styles.module.css';

// One small line under the title: "Paul · One min read · December 3, 2026".
// Replaces the stock date line and the stock authors row. Authors come from
// blog/authors.yml via each post's `authors:` list. Several authors read "Paul and Jon", "Paul, Jon, and Aaron".
function useReadingTimePlural() {
  const { selectMessage } = usePluralForm();
  return (readingTimeFloat: number) => {
    const readingTime = Math.ceil(readingTimeFloat);
    return selectMessage(
      readingTime,
      translate(
        {
          id: 'theme.blog.post.readingTime.plurals',
          description: 'Pluralized label for "{readingTime} min read"',
          message: 'One min read|{readingTime} min read',
        },
        { readingTime },
      ),
    );
  };
}

export default function BlogPostItemHeaderInfo({ className }: Props): ReactNode {
  const { metadata } = useBlogPost();
  const { date, readingTime, authors } = metadata;
  const readingTimePlural = useReadingTimePlural();
  const dateTimeFormat = useDateTimeFormat({
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const names = authors.map((author) => author.name).filter((name): name is string => !!name);
  const byline = new Intl.ListFormat('en', { type: 'conjunction' }).format(names);

  return (
    <div className={clsx(styles.container, 'margin-vert--md', className)}>
      {byline && (
        <>
          <span translate="no">{byline}</span>
          {' · '}
        </>
      )}
      {typeof readingTime !== 'undefined' && (
        <>
          {readingTimePlural(readingTime)}
          {' · '}
        </>
      )}
      <time dateTime={date}>{dateTimeFormat.format(new Date(date))}</time>
    </div>
  );
}
