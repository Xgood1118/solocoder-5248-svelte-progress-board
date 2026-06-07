import { a as attr, b as ensure_array_like, e as escape_html, d as derived } from "../../chunks/index.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let students = [];
    let searchQuery = "";
    let filterClass = "all";
    const classes = derived(() => {
      const set = new Set(students.map((s) => s.class));
      return ["all", ...Array.from(set).sort()];
    });
    const filteredStudents = derived(() => {
      let result = students;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        result = result.filter((s) => s.name.toLowerCase().includes(q));
      }
      return result;
    });
    $$renderer2.push(`<div class="page-container svelte-1uha8ag"><header class="page-header svelte-1uha8ag"><div class="header-content svelte-1uha8ag"><h1 class="page-title svelte-1uha8ag">📚 学生学习进度看板</h1> <p class="page-subtitle svelte-1uha8ag">K12 在线辅导 · 班级教学管理中心</p></div> <div class="view-switch svelte-1uha8ag"><a href="/" class="active svelte-1uha8ag">教师视角</a></div></header> <main class="page-main svelte-1uha8ag">`);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <div class="toolbar svelte-1uha8ag"><div class="search-box svelte-1uha8ag"><input type="text" placeholder="搜索学生姓名..."${attr("value", searchQuery)} class="svelte-1uha8ag"/></div> <div class="filter-class svelte-1uha8ag">`);
    $$renderer2.select(
      { value: filterClass, class: "" },
      ($$renderer3) => {
        $$renderer3.push(`<!--[-->`);
        const each_array = ensure_array_like(classes());
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let cls = each_array[$$index];
          $$renderer3.option({ value: cls }, ($$renderer4) => {
            $$renderer4.push(`${escape_html(cls === "all" ? "全部班级" : cls)}`);
          });
        }
        $$renderer3.push(`<!--]-->`);
      },
      "svelte-1uha8ag"
    );
    $$renderer2.push(`</div> <div class="student-count svelte-1uha8ag">共 ${escape_html(filteredStudents().length)} 名学生</div></div> `);
    {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="loading-state svelte-1uha8ag"><div class="spinner svelte-1uha8ag"></div> <p>正在加载学生数据...</p></div>`);
    }
    $$renderer2.push(`<!--]--></main></div>`);
  });
}
export {
  _page as default
};
