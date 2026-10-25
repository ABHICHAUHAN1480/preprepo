// @vitest-environment jsdom
import { describe,it,expect } from 'vitest';
import { render,screen } from '@testing-library/react';
import question from './fixtures/os-question.json';
import { StudyMarkdown } from './StudyMarkdown';

describe('source content rendering',()=>{
 it('preserves the table in an imported OS question',()=>{render(<StudyMarkdown text={question.statement}/>);expect(screen.getByRole('table')).toBeTruthy();expect(screen.getByText('Arrival')).toBeTruthy();expect(screen.getByText('Burst')).toBeTruthy()});
});
it('renders revision admonitions as text while retaining fenced code and math',()=>{const {container}=render(<StudyMarkdown text={'!!! important "Remember"\n    The formula is $x^2$.\n\n    ```c\n    int x = 2;\n    ```'}/>);expect(screen.getByRole('heading',{name:'Remember'})).toBeTruthy();expect(container.querySelector('.katex')).toBeTruthy();expect(container.querySelector('pre code')?.textContent).toContain('int x = 2;');expect(container.querySelectorAll('pre')).toHaveLength(1);});
