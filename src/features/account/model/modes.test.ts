import { DATE_MODES } from '@/test/msw/samples';
import { groupByPlace, isDatingPaused, missingItemsOf } from './modes';

const modes = {
  ...DATE_MODES,
  requirements: [
    { serviceMode: 'DATE' as const, missingItems: [] },
    { serviceMode: 'MATCH' as const, missingItems: ['PHOTO', 'INCOME'] },
  ],
};

it('서비스마다 모자란 항목을 찾는다', () => {
  expect(missingItemsOf(modes, 'DATE')).toEqual([]);
  expect(missingItemsOf(modes, 'MATCH')).toEqual(['PHOTO', 'INCOME']);
  expect(missingItemsOf({ ...modes, requirements: [] }, 'MATCH')).toEqual([]);
});

it('켜 둔 서비스의 항목이 모자랄 때만 소개가 멈춘 것으로 본다', () => {
  expect(isDatingPaused(modes)).toBe(false);
  expect(isDatingPaused({ ...modes, serviceMode: 'MATCH' })).toBe(true);
  expect(isDatingPaused({ ...modes, serviceMode: 'MATCH', datingEnabled: false })).toBe(false);
});

it('채우는 화면별로 묶고, 모르는 항목은 하나로 합친다', () => {
  expect(groupByPlace(['PREFERENCE', 'HOBBY', 'NEW_A', 'PHOTO', 'NEW_B', 'toString'])).toEqual([
    { place: 'photos', items: ['PHOTO'] },
    { place: 'profile', items: ['HOBBY', 'UNKNOWN'] },
    { place: 'preference', items: ['PREFERENCE'] },
  ]);
});
