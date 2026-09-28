import {useCallback, useEffect, useMemo, useState, type KeyboardEvent} from 'react'
import {set, unset, useClient, type ArrayOfPrimitivesInputProps} from 'sanity'
import {Box, Button, Card, Flex, Stack, Text, TextInput} from '@sanity/ui'

const key = (tag: string) => tag.trim().toLowerCase()

// Picks the most-used spelling for each tag so "Python" and "python" collapse into one option.
function canonicalTags(allTags: (string | null)[]) {
  const counts = new Map<string, Map<string, number>>()
  for (const raw of allTags) {
    const tag = raw?.trim()
    if (!tag) continue
    const spellings = counts.get(key(tag)) ?? new Map<string, number>()
    spellings.set(tag, (spellings.get(tag) ?? 0) + 1)
    counts.set(key(tag), spellings)
  }
  return [...counts.values()]
    .map((spellings) => [...spellings.entries()].sort((a, b) => b[1] - a[1])[0][0])
    .sort((a, b) => a.localeCompare(b))
}

type Option = {tag: string; isNew: boolean}

export function TagsInput(props: ArrayOfPrimitivesInputProps<string>) {
  const {onChange, readOnly, elementProps} = props
  const value = useMemo(() => (props.value ?? []) as string[], [props.value])
  const client = useClient({apiVersion: '2024-12-05'})

  const [existing, setExisting] = useState<string[]>([])
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [highlight, setHighlight] = useState(0)

  useEffect(() => {
    client
      .fetch<(string | null)[]>(`*[_type == "blog"].tags[]`)
      .then((tags) => setExisting(canonicalTags(tags ?? [])))
      .catch(console.error)
  }, [client])

  const selectedKeys = useMemo(() => new Set(value.map(key)), [value])

  const options = useMemo<Option[]>(() => {
    const q = key(query)
    const matches = existing
      .filter((tag) => !selectedKeys.has(key(tag)) && (!q || key(tag).includes(q)))
      .map((tag) => ({tag, isNew: false}))
    const exactExists = existing.some((tag) => key(tag) === q) || selectedKeys.has(q)
    return q && !exactExists ? [...matches, {tag: query.trim(), isNew: true}] : matches
  }, [existing, query, selectedKeys])

  const addTag = useCallback(
    (raw: string) => {
      const tag = raw.trim()
      if (!tag || selectedKeys.has(key(tag))) return
      const canonical = existing.find((t) => key(t) === key(tag)) ?? tag
      onChange(set([...value, canonical]))
      if (!existing.some((t) => key(t) === key(canonical))) {
        setExisting((prev) => [...prev, canonical].sort((a, b) => a.localeCompare(b)))
      }
      setQuery('')
      setHighlight(0)
    },
    [existing, onChange, selectedKeys, value],
  )

  const removeTag = useCallback(
    (index: number) => {
      const next = value.filter((_, i) => i !== index)
      onChange(next.length ? set(next) : unset())
    },
    [onChange, value],
  )

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      setHighlight((h) => Math.min(h + 1, options.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlight((h) => Math.max(h - 1, 0))
    } else if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      const option = open ? options[highlight] : undefined
      addTag(option ? option.tag : query)
    } else if (event.key === 'Escape') {
      setOpen(false)
    } else if (event.key === 'Backspace' && !query && value.length) {
      removeTag(value.length - 1)
    }
  }

  return (
    <Stack space={2}>
      {value.length > 0 && (
        <Flex gap={2} wrap="wrap">
          {value.map((tag, index) => (
            <Card key={`${tag}-${index}`} radius={2} tone="primary" border paddingLeft={2}>
              <Flex align="center" gap={1}>
                <Text size={1}>{tag}</Text>
                <Button
                  mode="bleed"
                  padding={2}
                  fontSize={1}
                  text="×"
                  aria-label={`Remove ${tag}`}
                  disabled={readOnly}
                  onClick={() => removeTag(index)}
                />
              </Flex>
            </Card>
          ))}
        </Flex>
      )}

      <Box style={{position: 'relative'}}>
        <TextInput
          {...elementProps}
          value={query}
          readOnly={readOnly}
          placeholder="Search tags or type a new one, then press Enter"
          autoComplete="off"
          onChange={(e) => {
            setQuery(e.currentTarget.value.replace(',', ''))
            setHighlight(0)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
        />

        {open && !readOnly && options.length > 0 && (
          <Card
            shadow={2}
            radius={2}
            padding={1}
            style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              marginTop: 4,
              zIndex: 10,
              maxHeight: 260,
              overflowY: 'auto',
            }}
          >
            <Stack space={1}>
              {options.map((option, index) => (
                <Button
                  key={option.isNew ? `new:${option.tag}` : option.tag}
                  mode={index === highlight ? 'default' : 'bleed'}
                  tone={option.isNew ? 'positive' : 'default'}
                  justify="flex-start"
                  text={option.isNew ? `Create "${option.tag}"` : option.tag}
                  onMouseEnter={() => setHighlight(index)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => addTag(option.tag)}
                />
              ))}
            </Stack>
          </Card>
        )}
      </Box>
    </Stack>
  )
}
