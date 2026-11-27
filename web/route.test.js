import assert from 'node:assert/strict'
import test from 'node:test'
import { estimate, line, path, pointAt, project, stops, total } from './route.js'

test('trajeto e projeção conservam o sentido da viagem', () => {
  assert.deepEqual(pointAt(0), path[0])
  assert.ok(Math.abs(project(pointAt(total * 0.4)).distance - total * 0.4) < 0.01)
  assert.ok(project(pointAt(total)).deviation < 0.001)
})

test('previsão exige posição recente, próxima e anterior à parada', () => {
  const [latitude, longitude] = pointAt(total * 0.4)
  const vehicle = { latitude, longitude, route: line, timestamp: 100 }
  assert.ok(estimate(vehicle, stops.at(-1), 110) > 0)
  assert.equal(estimate(vehicle, stops[0], 110), null)
  assert.equal(estimate(vehicle, stops.at(-1), 131), null)
  assert.equal(estimate({ ...vehicle, latitude: -4 }, stops.at(-1), 110), null)
})
