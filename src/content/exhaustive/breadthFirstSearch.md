---
type: exhaustive
order: 2
solverKey: breadthFirstSearch
friendlyName: Breadth First Search
defaults:
  evaluatingDetailLevel: 1
  maxEvaluatingDetailLevel: 1
---

# Breadth First Search (BFS)

Breadth First Search adalah algoritma exhaustive yang menjelajahi semua kemungkinan path secara level-by-level. Berbeda dengan Depth First Search yang menjelajah sedalam mungkin terlebih dahulu, BFS menjelajahi semua kemungkinan pada setiap level sebelum melanjutkan ke level berikutnya.

## Cara Kerja

1. Mulai dari titik awal
2. Tambahkan semua kemungkinan titik berikutnya ke dalam queue
3. Proses setiap path dalam queue secara berurutan
4. Untuk setiap path, tambahkan semua kemungkinan perpanjangan path ke queue
5. Lanjutkan hingga semua path lengkap telah dievaluasi

## Karakteristik

- **Kompleksitas:** O(n!) - sama dengan DFS
- **Memori:** Lebih besar dari DFS karena menyimpan banyak path secara simultan
- **Jaminan:** Menemukan solusi optimal
- **Kecepatan:** Umumnya lebih lambat dari Branch and Bound

## Perbedaan dengan DFS

DFS menjelajah sedalam mungkin sebelum backtrack, sedangkan BFS menjelajahi semua kemungkinan pada setiap "kedalaman" secara bersamaan.

## Implementation

```javascript
/* eslint-disable no-restricted-globals */
import makeSolver from "../solver/makeSolver";
import { pathCost } from "../solver/cost";

import {
  EVALUATING_PATH_COLOR,
  EVALUATING_SEGMENT_COLOR
} from "../../constants";

const breadthFirstSearch = async points => {
  const startPoint = points.shift();
  const allPoints = new Set(points);
  
  // Queue berisi: [currentPath, visitedSet, currentCost]
  let queue = [[[startPoint], new Set(), 0]];
  let bestCost = Infinity;
  let bestPath = null;
  let processedCount = 0;

  while (queue.length > 0) {
    // PENTING: Batasi queue size untuk mencegah memory overflow
    if (queue.length > 100000) {
      // Hanya ambil 50000 path terbaik
      queue.sort((a, b) => a[2] - b[2]);
      queue = queue.slice(0, 50000);
    }

    const [currentPath, visited, currentCost] = queue.shift();
    processedCount++;

    // Visualisasi setiap 1000 iterasi (tidak setiap iterasi!)
    if (processedCount % 1000 === 0) {
      self.setEvaluatingPaths(
        () => ({
          paths: [
            {
              path: currentPath,
              color: EVALUATING_PATH_COLOR
            }
          ],
          cost: currentCost
        }),
        1
      );
      await self.sleep();
    }

    // PRUNING: Skip jika sudah lebih mahal dari best
    if (currentCost >= bestCost) {
      continue;
    }

    // Cari titik yang belum dikunjungi
    const remaining = [...allPoints].filter(p => !visited.has(p));

    // Jika semua titik sudah dikunjungi
    if (remaining.length === 0) {
      const completePath = [...currentPath, startPoint];
      const totalCost = pathCost(completePath);

      if (totalCost < bestCost) {
        bestCost = totalCost;
        bestPath = completePath;
        self.setBestPath(bestPath, bestCost);
      }
      continue;
    }

    // Tambahkan semua kemungkinan titik berikutnya
    for (const nextPoint of remaining) {
      const newPath = [...currentPath, nextPoint];
      const newVisited = new Set(visited);
      newVisited.add(nextPoint);
      
      // Hitung cost parsial
      const newCost = pathCost(newPath);
      
      // PRUNING: Hanya tambahkan jika masih ada harapan
      if (newCost < bestCost) {
        queue.push([newPath, newVisited, newCost]);
      }
    }
  }

  if (bestPath) {
    self.setBestPath(bestPath, bestCost);
  }
};

makeSolver(breadthFirstSearch);

```