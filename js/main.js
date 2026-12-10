
// 获取所有筛选按钮
const filterButtons = document.querySelectorAll(".filter-btn");

// 获取所有作品卡片
const workCards = document.querySelectorAll(".work-card");

// 遍历所有按钮
filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        // 获取当前按钮的分类
        const selectedCategory = button.dataset.filter;

        // 更新按钮选中状态
        filterButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        // 根据分类显示作品
        workCards.forEach(card => {

            const cardCategory = card.dataset.category;

            if (
                selectedCategory === "all" ||
                selectedCategory === cardCategory
            ) {
                card.style.display = "block";
            } else {
                card.style.display = "none";
            }

        });

    });

});
// 返回顶部功能

const backToTop = document.getElementById("back-to-top");

// 监听页面滚动
window.addEventListener("scroll", () => {

    if (window.scrollY > 300) {
        backToTop.classList.add("visible");
    } else {
        backToTop.classList.remove("visible");
    }

});
