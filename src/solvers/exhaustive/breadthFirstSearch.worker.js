/* eslint-disable no-restricted-globals */
import makeSolver from "../makeSolver";
import { pathCost } from "../cost";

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
    // Batasi ukuran queue agar tidak membengkak
    if (queue.length > 100000) {
      queue.sort((a, b) => a[2] - b[2]);
      queue = queue.slice(0, 50000);
    }

    const [currentPath, visited, currentCost] = queue.shift();
    processedCount++;

    // === VISUALISASI PATH YANG SUDAH DILALUI ===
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
    await self.sleep(0.5); // sedikit jeda biar kelihatan jalurnya

    // Jika sudah terlalu mahal, skip (pruning)
    if (currentCost >= bestCost) continue;

    // Cari titik yang belum dikunjungi
    const remaining = [...allPoints].filter(p => !visited.has(p));

    // === JIKA SUDAH MENGUNJUNGI SEMUA TITIK ===
    if (remaining.length === 0) {
      const completePath = [...currentPath, startPoint];
      const totalCost = pathCost(completePath);

      // Visualisasi path lengkap yang baru ditemukan
      self.setEvaluatingPath(() => ({
        path: { path: completePath, color: EVALUATING_SEGMENT_COLOR },
        cost: totalCost
      }));
      await self.sleep(1);

      if (totalCost < bestCost) {
        bestCost = totalCost;
        bestPath = completePath;
        self.setBestPath(bestPath, bestCost);
      }
      continue;
    }

    // === EKSPANSI NODE ===
    for (const nextPoint of remaining) {
      const newPath = [...currentPath, nextPoint];
      const newVisited = new Set(visited);
      newVisited.add(nextPoint);
      
      const newCost = pathCost(newPath);

      // Hanya tambahkan ke queue jika masih lebih murah dari bestCost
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
