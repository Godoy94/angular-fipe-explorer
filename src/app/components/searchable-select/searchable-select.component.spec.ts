import { TestBed } from '@angular/core/testing';
import { FipeItem } from '../../models/fipe.models';
import { SearchableSelectComponent } from './searchable-select.component';

describe('SearchableSelectComponent', () => {
  const sampleItems: FipeItem[] = [
    { codigo: '1', nome: 'Citroën' },
    { codigo: '2', nome: 'Chevrolet' },
    { codigo: '3', nome: 'Volkswagen' },
  ];

  it('filters options ignoring accents and case', () => {
    const fixture = TestBed.createComponent(SearchableSelectComponent);
    fixture.componentRef.setInput('inputId', 'marca');
    fixture.componentRef.setInput('label', 'Marca');
    fixture.componentRef.setInput('items', sampleItems);
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.dispatchEvent(new Event('focus'));
    input.value = 'citroen';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const options = fixture.nativeElement.querySelectorAll('[role="option"]');
    expect(options).toHaveLength(1);
    expect(options[0].textContent).toContain('Citroën');
  });

  it('emits selected item when an option is clicked', () => {
    const fixture = TestBed.createComponent(SearchableSelectComponent);
    fixture.componentRef.setInput('inputId', 'marca');
    fixture.componentRef.setInput('label', 'Marca');
    fixture.componentRef.setInput('items', sampleItems);
    let emitted: FipeItem | null | undefined;
    fixture.componentInstance.selectionChange.subscribe((item) => (emitted = item));
    fixture.detectChanges();

    fixture.componentInstance.openDropdown();
    fixture.detectChanges();

    const buttons: NodeListOf<HTMLButtonElement> =
      fixture.nativeElement.querySelectorAll('[role="option"]');
    buttons[1].click();
    fixture.detectChanges();

    expect(emitted).toEqual(sampleItems[1]);
    expect(fixture.componentInstance.isOpen()).toBe(false);
  });

  it('shows empty state when no option matches the search term', () => {
    const fixture = TestBed.createComponent(SearchableSelectComponent);
    fixture.componentRef.setInput('inputId', 'marca');
    fixture.componentRef.setInput('label', 'Marca');
    fixture.componentRef.setInput('items', sampleItems);
    fixture.detectChanges();

    fixture.componentInstance.openDropdown();
    fixture.componentInstance.query.set('Ferrari');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Nenhuma opção encontrada');
  });

  it('clears selection when clear button is clicked', () => {
    const fixture = TestBed.createComponent(SearchableSelectComponent);
    fixture.componentRef.setInput('inputId', 'marca');
    fixture.componentRef.setInput('label', 'Marca');
    fixture.componentRef.setInput('items', sampleItems);
    fixture.componentRef.setInput('selectedId', '2');
    let emitted: FipeItem | null | undefined = sampleItems[1];
    fixture.componentInstance.selectionChange.subscribe((val) => (emitted = val));
    fixture.detectChanges();

    const clearBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.clear-btn');
    clearBtn.click();
    expect(emitted).toBeNull();
  });
});
