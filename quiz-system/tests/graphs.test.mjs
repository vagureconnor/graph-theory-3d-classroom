import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

// 直接执行课件内使用的算法，浏览器渲染函数在此不调用。
const src = ['campus', 'models', 'friendship']
  .map((name) => readFileSync(new URL('../../src/' + name + '.js', import.meta.url), 'utf8'))
  .join('\n')
const { edges, routeFrames, puzzle, layered, pixelGraph, contacts, friendStats } = runInNewContext(
  src + '\n;({edges,routeFrames,puzzle,layered,pixelGraph,contacts,friendStats})',
)
test('好友网络的双向关系、六份名单和小林的反例一致', () => {
  assert.equal(contacts.length, 7)
  const stats = contacts.map((list, i) => {
    assert.equal(list.length, new Set(list).size)
    assert.ok(list.every((j) => i !== j && contacts[j].includes(i)))
    return friendStats(i)
  })
  assert.deepEqual([...stats[0].counts], [3, 6, 3])
  assert.equal(stats[0].mean, 4)
  assert.equal(contacts.filter((list) => list.includes(6)).length, 6)
  assert.equal(stats.filter(({ own, mean }) => mean > own).length, 6)
  assert.equal(stats[6].own, 6)
  assert.equal(stats[6].mean, 3)
})
test('校园图的路径和生成树由当前边集决定', () => {
  const finish = (k, graph = edges) => routeFrames(k, graph).at(-1)
  assert.equal(finish(0).nodes.join(''), 'ABDF')
  assert.match(finish(0).state, /总权 16/)
  assert.equal(finish(1).nodes.join(''), 'ACDEF')
  assert.match(finish(1).state, /总权 11/)
  assert.match(finish(2).state, /总权 12/)
  const isolated = edges.filter((e) => !e.includes('F'))
  for (const k of [0, 1]) assert.match(finish(k, isolated).desc, /不可达/)
  assert.equal(finish(2, isolated).path.length, 4)
  assert.match(finish(2, isolated).state, /总权 8/)
})
test('隐式搜索到达目标且过河的每一步都安全', () => {
  assert.equal(puzzle(false).length, 7)
  assert.equal(puzzle(false).at(-1)[0], '3,4')
  const path = puzzle(true)
  assert.equal(path.length, 8)
  assert.equal(path.at(-1)[0], '1111')
  for (const [[a, b, c, d]] of path) assert.ok(a === c || (b !== c && c !== d))
})
test('每张券必须用在一条真实的道路上', () => {
  for (const k of [0, 1, 2]) {
    const path = layered(k)
    assert.equal(path.at(-1)[2], [11, 5, 2][k])
    for (let i = 1; i < path.length; i++) {
      const [u, m, c] = path[i - 1],
        [v, n, d] = path[i]
      const e = edges.find((e) => e.includes(u) && e.includes(v))
      assert.ok(u !== v && e)
      assert.ok(m === n || m === n + 1)
      assert.equal(d - c, n === m ? e[2] : 0)
    }
  }
})
test('像素图最大流与最小割容量一致', () => {
  const { total, side, pairs, source, sink } = pixelGraph()
  assert.equal(total, 62)
  assert.ok(side.has(source) && !side.has(sink))
  assert.equal(
    total,
    pairs.filter(([a, b]) => side.has(a) !== side.has(b)).reduce((v, e) => v + e[2], 0),
  )
})
